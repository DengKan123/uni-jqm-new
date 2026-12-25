/**
 * 社区接口层（视频 / 图文 / AI 角色）
 *
 * 页面只依赖这里导出的方法，不直接拼接口、不写死数据。
 * 默认 USE_MOCK = false，走后端 /community/* 接口；
 * 想只看 UI 时把 USE_MOCK 改成 true，数据来自 api/mock/community.mock.js。
 * 上线前记得删除 api/mock 目录以及本文件对它的 import，避免把假数据打进包里。
 *
 * AI 对话 / 语音通话走即构方案：
 * - 文本：后端调用 ZEGO AI Agent（LLM + TTS）生成回复，本文件 sendAiMessage 负责收发；
 *         如果后端改用 ZIM 实时推送，页面可复用 common/zim.js 的 onZimMessage 接收。
 * - 语音：后端用 ZEGO RTC + AI Agent 建立房间，startAiCall 返回 rtc 房间凭证；
 *   callMode=bailian 的角色走后端 WS 代理百炼实时语音（不依赖 ZEGO），页面 ai-call-ws。
 *
 * 统一响应格式：{ success, code: 200, message, data }（兼容 code=0）
 * 鉴权：登录后把 token 写入 storage（uni.setStorageSync('token', token)），这里会自动带上。
 * 本地联调：后端默认 community.demo-mode=true，未登录会用演示用户读写。
 */
import * as mock from './mock/community.mock.js'
// 接口域名：统一从 utils/request.js 读取(环境变量 VITE_API_BASE_URL)
import {
	BASE_URL,
	handleUnauthorized,
	LOGIN_EXPIRED_MESSAGE
} from '@/utils/request.js'

const USE_MOCK = false

function authHeader() {
	const token = uni.getStorageSync('token')
	if (!token) return {}
	return {
		Authorization: String(token).startsWith('Bearer ') ? token : 'Bearer ' + token
	}
}

function request(options = {}) {
	const header = Object.assign({
		'Content-Type': 'application/json'
	}, authHeader())
	return new Promise((resolve, reject) => {
		uni.request({
			url: BASE_URL + options.url,
			method: options.method || 'GET',
			data: options.data || {},
			header,
			// 图片生成耗时较长，允许调用方单独指定超时时间
			...(options.timeout ? { timeout: options.timeout } : {}),
			success: res => {
				if (res.statusCode !== 200) {
					// 登录过期：清除登录信息并跳登录页，提示固定文案
					if (res.statusCode === 401) {
						if (options.skipAuthHandling) {
							reject(new Error((res.data && res.data.message) || '接口暂不可用，请确认后端已更新'))
							return
						}
						handleUnauthorized()
						reject(new Error(LOGIN_EXPIRED_MESSAGE))
						return
					}
					const body = res.data || {}
					reject(body.message ? new Error(body.message) : res)
					return
				}
				const body = res.data || {}
				// 后端 R 统一返回 code=200；mock 数据是直接返回，不带 code
				if (body.code !== undefined && body.code !== 0 && body.code !== 200) {
					reject(new Error(body.message || '请求失败'))
					return
				}
				resolve(body.data !== undefined ? body.data : body)
			},
			fail: err => reject(new Error(err && err.errMsg ? err.errMsg : '网络请求失败'))
		})
	})
}

function call(realOptions, mockHandler) {
	return USE_MOCK ? mockHandler() : request(realOptions)
}

/* ---------------- 消息会话 ---------------- */

/**
 * 消息页聊天会话列表（用户 + AI 混排，按最近消息时间倒序）
 * GET /community/conversations
 * 返回 [{ convId, isAi, roleId, userId, name, avatar, preview, ts, online }]
 */
export function fetchConversations() {
	return call({
		url: '/community/conversations'
	}, () => [])
}

/* ---------------- 列表 / 详情 ---------------- */

/**
 * 社区信息流
 * GET /community/feed?tab=recommend|follow|mine&type=all|video|article|ai&page=1&size=20
 * tab=mine 需要登录，返回当前用户自己发布的动态（个人主页“最近动态”使用）
 */
export function getFeed(params = {}) {
	return call({
		url: '/community/feed',
		data: params
	}, () => mock.fetchFeed(params))
}

/**
 * 作品详情
 * GET /community/posts/:id
 */
export function getPostDetail(params = {}) {
	return call({
		url: '/community/posts/' + params.id
	}, () => mock.fetchPostDetail(params))
}

/* ---------------- 作品互动 ---------------- */

/**
 * 点赞 / 取消点赞
 * POST /community/posts/:id/like  { liked: true|false }
 */
export function likePost(params = {}) {
	return call({
		url: '/community/posts/' + params.id + '/like',
		method: 'POST',
		data: {
			liked: params.liked
		}
	}, () => mock.setPostLike(params))
}

/**
 * 收藏 / 取消收藏
 * POST /community/posts/:id/collect  { collected: true|false }
 */
export function collectPost(params = {}) {
	return call({
		url: '/community/posts/' + params.id + '/collect',
		method: 'POST',
		data: {
			collected: params.collected
		}
	}, () => mock.setPostCollect(params))
}

/**
 * 关注 / 取消关注作者
 * POST /community/follow  { targetId, following }
 */
export function followUser(params = {}) {
	return call({
		url: '/community/follow',
		method: 'POST',
		data: {
			targetId: params.targetId,
			following: params.following
		}
	}, () => mock.setFollow(params))
}

/** 当前用户的关注/粉丝列表 tab=fans|follow */
export function getMyFollowList(tab = 'fans') {
	return request({
		url: '/community/follows',
		data: { tab }
	})
}

/**
 * 作者主页资料（粉丝/关注/获赞/流量 + 关注状态）
 * GET /community/users/:id/profile
 */
export function getAuthorProfile(params = {}) {
	return call({
		url: '/community/users/' + params.id + '/profile'
	}, () => null)
}

/**
 * AI 角色点赞
 * POST /community/ai/:id/like  { liked }
 */
export function likeAiCharacter(params = {}) {
	return call({
		url: '/community/ai/' + params.id + '/like',
		method: 'POST',
		data: {
			liked: params.liked
		}
	}, () => mock.setAiLike(params))
}

/* ---------------- 评论 ---------------- */

/**
 * 评论列表
 * GET /community/posts/:id/comments?page=1&size=20
 */
export function getComments(params = {}) {
	return call({
		url: '/community/posts/' + params.postId + '/comments',
		data: {
			page: params.page || 1,
			size: params.size || 20
		}
	}, () => mock.fetchComments(params))
}

/**
 * 发表评论
 * POST /community/posts/:id/comments  { content }
 */
export function addComment(params = {}) {
	return call({
		url: '/community/posts/' + params.postId + '/comments',
		method: 'POST',
		data: {
			content: params.content,
			image: params.image
		}
	}, () => mock.createComment(params))
}

/**
 * 评论点赞
 * POST /community/comments/:id/like  { liked }
 */
export function likeComment(params = {}) {
	return call({
		url: '/community/comments/' + params.commentId + '/like',
		method: 'POST',
		data: {
			liked: params.liked
		}
	}, () => mock.setCommentLike(params))
}

/* ---------------- 弹幕 ---------------- */

/**
 * 弹幕列表
 * GET /community/posts/:id/danmaku
 */
export function getDanmaku(params = {}) {
	return call({
		url: '/community/posts/' + params.postId + '/danmaku'
	}, () => mock.fetchDanmaku(params))
}

/**
 * 发送弹幕
 * POST /community/posts/:id/danmaku  { content }
 */
export function sendDanmaku(params = {}) {
	return call({
		url: '/community/posts/' + params.postId + '/danmaku',
		method: 'POST',
		data: {
			content: params.content
		}
	}, () => mock.createDanmaku(params))
}

/* ---------------- AI 角色 ---------------- */

/**
 * AI 角色资料
 * GET /community/ai/:id
 */
export function getAiCharacter(params = {}) {
	return call({
		url: '/community/ai/' + params.id
	}, () => mock.fetchAiCharacter(params))
}

/**
 * AI 会话历史（即构 AI Agent 的历史消息由后端落库后返回）
 * GET /community/ai/:id/messages
 */
export function getAiMessages(params = {}) {
	return call({
		url: '/community/ai/' + params.characterId + '/messages'
	}, () => mock.fetchAiMessages(params))
}

/**
 * 发送消息并等待 AI 回复
 * POST /community/ai/:id/messages  { content }
 * 返回：{ id, role: 'ai', text, audioUrl }
 * 后端职责：把 content 交给即构 AI Agent，返回文本 + TTS 音频地址。
 */
export function sendAiMessage(params = {}) {
	return call({
		url: '/community/ai/' + params.characterId + '/messages',
		method: 'POST',
		data: {
			content: params.content
		}
	}, () => mock.createAiMessage(params))
}

/**
 * ZIM http 模式：用户消息已经通过 ZIM 发出，这里只触发后端生成并分段推送 AI 回复。
 * POST /community/ai/:id/zim-reply  { content, zimUserId }
 */
export function triggerZimReply(params = {}) {
	return request({
		url: '/community/ai/' + params.characterId + '/zim-reply',
		method: 'POST',
		data: {
			content: params.content,
			zimUserId: params.zimUserId
		}
	})
}

/**
 * 文字聊天语音播报：按角色当前音色即时合成语音。
 * POST /community/ai/:id/voice { text }
 * 返回：{ url, duration }
 */
export function synthesizeAiVoice(params = {}) {
	return request({
		url: '/community/ai/' + params.characterId + '/voice',
		method: 'POST',
		data: {
			text: params.text
		}
	})
}

/**
 * 语音转文字
 * POST /community/asr  （multipart，字段 file）
 * 返回：{ text }
 */
export function recognizeVoice(params = {}) {
	if (USE_MOCK) {
		return mock.recognizeVoice(params)
	}
	return new Promise((resolve, reject) => {
		if (!params.filePath) {
			reject(new Error('没有获取到录音文件'))
			return
		}
		const token = uni.getStorageSync('token')
		uni.uploadFile({
			url: BASE_URL + '/community/asr',
			filePath: params.filePath,
			name: 'file',
			formData: {
				duration: params.duration || 0
			},
			header: authHeader(),
			success: res => {
				let body = {}
				try {
					body = JSON.parse(res.data || '{}')
				} catch (e) {
					body = {}
				}
				if (res.statusCode !== 200 ||
					(body.code !== undefined && body.code !== 0 && body.code !== 200)) {
					reject(new Error(body.message || '语音识别失败'))
					return
				}
				const data = body.data !== undefined ? body.data : body
				if (data && data.text) resolve(data)
				else reject(new Error('没有识别到语音内容'))
			},
			fail: err => reject(new Error((err && err.errMsg) || '语音上传失败'))
		})
	})
}

/* ---------------- AI 语音通话 ---------------- */

/**
 * 发起 AI 通话
 * POST /community/ai/:id/call
 * 返回：{ callId, rtc: { appId, roomId, userId, token } | null }
 * 真实场景由后端调用即构 RTC / AI Agent，前端拿到 rtc 参数后连接房间。
 */
export function startAiCall(params = {}) {
	if (USE_MOCK) {
		return mock.startAiCall(params)
	}
	return request({
		url: '/community/ai/' + params.id + '/call',
		method: 'POST',
		data: {
			mode: params.mode,
			roomId: params.roomId,
			userStreamId: params.userStreamId,
			zimUserId: params.zimUserId
		}
	}).then(res => ({
		mode: res.mode || 'zego',
		callId: res.callId,
		mock: res.mock === true,
		rtc: res.roomId ? {
			appId: Number(res.appId),
			roomId: res.roomId,
			userId: res.userId,
			userStreamId: res.userStreamId,
			token: res.token,
			agentStreamId: res.agentStreamId,
			agentUserId: res.agentUserId,
			agentInstanceId: res.agentInstanceId
		} : null
	}))
}

/**
 * 结束 AI 通话
 * POST /community/ai/:id/call/stop  { callId, duration, transcripts }
 * transcripts：通话对话转写 [{role:'user'|'ai', text}]，后端归档为 IM 聊天记录
 */
export function endAiCall(params = {}) {
	return call({
		url: '/community/ai/' + params.id + '/call/stop',
		method: 'POST',
		data: {
			callId: params.callId,
			duration: params.duration,
			transcripts: params.transcripts
		}
	}, () => mock.endAiCall(params))
}

/* ---------------- 搜索 / 话题 / 发布 ---------------- */

/** 社区模糊搜索 GET /community/search */
export function searchCommunity(params = {}) {
	return request({
		url: '/community/search',
		data: {
			keyword: params.keyword || '',
			page: params.page || 1,
			size: params.size || 20
		}
	})
}

/** 话题列表 GET /community/topics */
export function getTopics(params = {}) {
	return request({
		url: '/community/topics',
		data: {
			keyword: params.keyword || '',
			limit: params.limit || 30
		}
	})
}

/** 创建自定义话题 POST /community/topics */
export function createTopic(params = {}) {
	return request({
		url: '/community/topics',
		method: 'POST',
		data: {
			name: params.name,
			description: params.description || ''
		}
	})
}

/** 发布图文/视频动态 POST /community/posts */
export function publishPost(params = {}) {
	return request({
		url: '/community/posts',
		method: 'POST',
		data: params
	})
}

/** 上传社区图片/视频 */
export function uploadCommunityFile(params = {}) {
	const token = uni.getStorageSync('token')
	// #ifdef H5
	// H5 录音经 Web Audio 产出 blob URL（无扩展名，uni.uploadFile 取不到文件名，后端会报类型不合法），
	// 用原生 XHR 上传并显式指定带后缀的文件名
	if (params.filePath && String(params.filePath).indexOf('blob:') === 0) {
		return new Promise((resolve, reject) => {
			fetch(params.filePath).then(res => res.blob()).then(blob => {
				const fileName = params.fileName ||
					(params.type === 'voice' ? 'voice_' + Date.now() + '.wav' : 'file_' + Date.now() + '.png')
				const file = new File([blob], fileName, { type: blob.type || 'application/octet-stream' })
				const fd = new FormData()
				fd.append('file', file)
				fd.append('type', params.type || 'image')
				const headers = authHeader()
				const xhr = new XMLHttpRequest()
				xhr.open('POST', BASE_URL + '/community/upload')
				Object.keys(headers || {}).forEach(k => xhr.setRequestHeader(k, headers[k]))
				xhr.onload = () => {
					let body = {}
					try {
						body = JSON.parse(xhr.responseText || '{}')
					} catch (e) {
						body = {}
					}
					if (xhr.status !== 200 ||
						(body.code !== undefined && body.code !== 0 && body.code !== 200)) {
						reject(new Error(body.message || '上传失败'))
						return
					}
					resolve(body.data !== undefined ? body.data : body)
				}
				xhr.onerror = () => reject(new Error('上传失败'))
				xhr.send(fd)
			}).catch(() => reject(new Error('读取录音文件失败')))
		})
	}
	// #endif
	return new Promise((resolve, reject) => {
		uni.uploadFile({
			url: BASE_URL + '/community/upload',
			filePath: params.filePath,
			name: 'file',
			formData: {
				type: params.type || 'image'
			},
			header: authHeader(),
			success: res => {
				let body = {}
				try {
					body = JSON.parse(res.data || '{}')
				} catch (e) {
					body = {}
				}
				if (res.statusCode !== 200 ||
					(body.code !== undefined && body.code !== 0 && body.code !== 200)) {
					reject(new Error(body.message || '上传失败'))
					return
				}
				resolve(body.data !== undefined ? body.data : body)
			},
			fail: err => reject(new Error((err && err.errMsg) || '上传失败'))
		})
	})
}
/** 我的动态（含审核中/驳回，仅自己可见） */
export function getMyCommunityPosts(params = {}) {
	return request({
		url: '/community/my/posts',
		data: {
			state: params.state || 'all',
			page: params.page || 1,
			size: params.size || 10
		}
	})
}

/** 我创作的 AI 数字人作品 */
export function getMyAiWorks() {
	return request({ url: '/community/my/works' })
}

/** 我收藏的数字人和社区作品 */
export function getMyCollections() {
	return request({ url: '/community/my/collections' })
}

/** 收藏/取消收藏 AI 数字人 */
export function collectAiCharacter(params = {}) {
	return request({
		url: '/community/ai/' + params.id + '/collect',
		method: 'POST',
		data: { collected: params.collected }
	})
}

/** AI角色创作：创建角色（音色由后端根据角色信息调用大模型自动匹配官方音色） */
export function createAiCharacter(params = {}) {
	return request({
		url: '/community/ai/characters',
		method: 'POST',
		data: {
			name: params.name,
			persona: params.persona,
			greeting: params.greeting,
			imageUrl: params.imageUrl,
			appearance: params.appearance,
			style: params.style,
			gender: params.gender,
			background: params.background
		}
	})
}

/** AI角色创作：保存作品草稿（编辑已有作品，音色由后端重新自动匹配） */
export function updateAiCharacter(params = {}) {
	return request({
		url: '/community/ai/characters/' + params.id,
		method: 'PUT',
		data: {
			name: params.name,
			persona: params.persona,
			greeting: params.greeting,
			imageUrl: params.imageUrl,
			appearance: params.appearance,
			style: params.style,
			gender: params.gender,
			background: params.background
		}
	})
}

/** AI角色创作：读取自己的作品详情（用于编辑草稿） */
export function getMyAiWorkDetail(params = {}) {
	return request({
		url: '/community/ai/characters/' + params.id
	})
}

/** AI角色创作：发布作品（发布后可聊天，不可再修改） */
export function publishAiCharacter(params = {}) {
	return request({
		url: '/community/ai/' + params.id + '/publish',
		method: 'POST'
	})
}

/** AI角色创作：从社区隐藏已分享的帖子 */
export function hideAiCharacter(params = {}) {
	return request({
		url: '/community/ai/' + params.id + '/hide',
		method: 'POST'
	})
}

/** AI角色创作：删除作品 */
export function deleteAiCharacter(params = {}) {
	return request({
		url: '/community/ai/' + params.id,
		method: 'DELETE'
	})
}

/** AI角色创作：分享到社区 */
export function shareAiCharacter(params = {}) {
	return request({
		url: '/community/ai/' + params.id + '/share',
		method: 'POST',
		data: { caption: params.caption }
	})
}

export function uploadCommunityCoverData(dataUrl) {
	return request({
		url: '/community/upload/cover',
		method: 'POST',
		data: { dataUrl }
	})
}

export function getHomeCards() {
	return request({ url: '/home/cards' })
}

/* ---------------- 页面配置（Banner/功能按钮，后台可维护） ---------------- */

/**
 * 社区页面配置：启用的 Banner 轮播与功能按钮（后台内容维护）
 * GET /community/page_config/enabled
 * 返回 { banners, funcs }，图片为相对路径时自动补全 BASE_URL
 */
export function getCommunityPageConfig() {
	const resolveUrl = url => {
		if (!url) return url
		return /^https?:\/\//i.test(url) ? url : BASE_URL + url
	}
	return request({ url: '/community/page_config/enabled' }).then(data => {
		const banners = ((data && data.banners) || []).map(item => ({
			id: item.id,
			imageUrl: resolveUrl(item.imageUrl),
			jumpPath: item.jumpPath || ''
		}))
		const funcs = ((data && data.funcs) || []).map(item => ({
			id: item.id,
			label: item.title,
			icon: resolveUrl(item.imageUrl),
			jumpPath: item.jumpPath || ''
		}))
		return { banners, funcs }
	})
}

/* ---------------- 智慧卡（塔罗） ---------------- */

/** 智慧卡牌库：GET /community/wisdom/cards */
export function getWisdomCards() {
	return request({ url: '/community/wisdom/cards' })
}

/** 今日一张智慧卡：GET /community/wisdom/daily */
export function getDailyWisdomCard() {
	return request({ url: '/community/wisdom/daily' })
}

/** 创建一个抽牌记录并获取牌面：POST /community/wisdom/readings { question, spreadId } */
export function createWisdomReading(params = {}) {
	return request({
		url: '/community/wisdom/readings',
		method: 'POST',
		data: {
			question: params.question || '',
			spreadId: params.spreadId || ''
		},
		timeout: 30000
	})
}

/** AI 解读一条抽牌记录：POST /community/wisdom/readings/{id}/interpret */
export function interpretWisdomReading(params = {}) {
	return request({
		url: '/community/wisdom/readings/' + params.id + '/interpret',
		method: 'POST',
		timeout: 120000
	})
}

/** 智慧卡历史记录：GET /community/wisdom/readings?page=&size= */
export function getWisdomReadings(params = {}) {
	return request({
		url: '/community/wisdom/readings',
		data: {
			page: params.page || 1,
			size: params.size || 20
		}
	})
}

/** 智慧卡记录详情：GET /community/wisdom/readings/{id} */
export function getWisdomReading(params = {}) {
	return request({ url: '/community/wisdom/readings/' + params.id })
}

/** 删除一条智慧卡记录：DELETE /community/wisdom/readings/{id} */
export function deleteWisdomReading(params = {}) {
	return request({
		url: '/community/wisdom/readings/' + params.id,
		method: 'DELETE'
	})
}

/** AI 改写塔罗问题：POST /community/wisdom/rephrase { question } */
export function rephraseWisdomQuestion(params = {}) {
	return request({
		url: '/community/wisdom/rephrase',
		method: 'POST',
		data: { question: params.question || '' },
		timeout: 60000
	})
}

/** 星盘 AI 基础/深度解读：POST /community/astrology/interpret { scene: basic|deep } */
export function interpretAstrology(params = {}) {
	const scene = params.scene === 'deep' || params.scene === 'basic-cards' || params.scene === 'natal-elements' || params.scene === 'sky-events' || params.scene === 'transit-fortune' || params.scene === 'transit-mind' || params.scene === 'constellation-profile'
		? params.scene : 'basic'
	return request({
		url: '/community/astrology/interpret',
		method: 'POST',
		data: {
			kind: params.kind || 'natal',
			title: params.title || '',
			summary: params.summary || '',
			scene,
			cacheDate: params.cacheDate || '',
			cacheKey: params.cacheKey || '',
			regenerate: !!params.regenerate
		},
		timeout: 120000
	})
}

/**
 * 删除星盘档案（逻辑删除）
 * DELETE /community/astrology/archive/:id
 */
export function deleteAstroArchive(id) {
	return request({
		url: '/community/astrology/archive/' + id,
		method: 'DELETE'
	})
}

/* ---------------- 星盘档案（我绑定的人） ---------------- */

/**
 * 我的星盘档案列表
 * POST /community/astrology/archive/list
 * 返回 [{ id, avatar, name, relation, gender, birthDate, birthTime, birthCity, birthLat, birthLng, residenceCity, timezone, mbti, createDate }]
 */
export function listAstroArchives() {
	return call({
		url: '/community/astrology/archive/list',
		method: 'POST',
		data: {}
	}, () => [])
}

/**
 * 保存星盘档案（新增或编辑；编辑时带 id）
 * POST /community/astrology/archive/save
 */
export function saveAstroArchive(params = {}) {
	return call({
		url: '/community/astrology/archive/save',
		method: 'POST',
		data: {
			id: params.id || null,
			avatar: params.avatar || '',
			name: params.name || '',
			relation: params.relation || '',
			gender: params.gender || '',
			birthDate: params.birthDate || '',
			birthTime: params.birthTime || '',
			birthCity: params.birthCity || '',
			birthLat: params.birthLat === undefined || params.birthLat === null || params.birthLat === ''
				? null : Number(params.birthLat),
			birthLng: params.birthLng === undefined || params.birthLng === null || params.birthLng === ''
				? null : Number(params.birthLng),
			residenceCity: params.residenceCity || '',
			timezone: params.timezone || '',
			mbti: params.mbti || ''
		}
	}, () => params)
}

/** 先进数据库查今天的基础解读；不调用模型，没有时返回 found=false：POST /community/astrology/basic-reading */
export function getAstrologyBasicReadingCache(params = {}) {
	const scene = params.scene === 'basic-cards' || params.scene === 'natal-elements'
		? params.scene : ''
	return request({
		url: '/community/astrology/basic-reading',
		method: 'POST',
		data: {
			kind: params.kind || 'natal',
			scene,
			cacheDate: params.cacheDate || '',
			cacheKey: params.cacheKey || ''
		},
		timeout: 20000
	})
}

/**
 * 资料保存后同步生成 AI 解读并落库（摘要未变化时后端直接复用，不重复调用模型）
 * POST /community/profile-interpretation/sync
 */
export function syncProfileInterpretation(params = {}) {
	return request({
		url: '/community/profile-interpretation/sync',
		method: 'POST',
		data: {
			archiveId: params.archiveId,
			type: params.type || 'xingzuo',
			summary: params.summary || '',
			force: !!params.force
		},
		timeout: 120000
	})
}

/**
 * 只读查询资料 AI 解读（只查表，不实时调用模型）
 * POST /community/profile-interpretation/get
 */
export function getProfileInterpretation(params = {}) {
	return request({
		url: '/community/profile-interpretation/get',
		method: 'POST',
		data: {
			archiveId: params.archiveId,
			type: params.type || 'xingzuo'
		},
		timeout: 20000
	})
}

/** 保存当前用户的完整行运盘参数快照：POST /community/astrology/transit-params/snapshot */
export function saveAstrologyTransitParamSnapshot(params = {}) {
	return request({
		url: '/community/astrology/transit-params/snapshot',
		method: 'POST',
		data: {
			kind: 'transit',
			targetDate: params.targetDate || '',
			targetTime: params.targetTime || '',
			cacheKey: params.cacheKey || '',
			payloadJson: params.payloadJson || ''
		},
		timeout: 20000
	})
}

/** 同步当前档案的本命性格/元素人格，作为同类评论区的发言资格：POST /community/astrology/personality/member */
export function syncAstrologyPersonality(params = {}) {
	return request({
		url: '/community/astrology/personality/member',
		method: 'POST',
		data: {
			polarityType: params.polarityType || '',
			elementType: params.elementType || ''
		}
	})
}

/** 同步当前行运解读里的方向标签，作为行运类型评论区的准入：POST /community/astrology/comment-types/transit/sync */
export function syncAstrologyTransitCommentTypes(params = {}) {
	return request({
		url: '/community/astrology/comment-types/transit/sync',
		method: 'POST',
		data: { tags: params.tags || [] }
	})
}

/** 把星象日历的事件标题加入 sky 类型字典（新标题加入，旧标题复用）：POST /community/astrology/comment-types/sky/sync */
export function syncAstrologySkyCommentTypes(params = {}) {
	return request({
		url: '/community/astrology/comment-types/sky/sync',
		method: 'POST',
		data: { titles: params.titles || [] }
	})
}

/** 批量读取评论区正在参与讨论的人数：POST /community/astrology/personality/comments/participant-counts */
export function getAstrologyCommentParticipantCounts(params = {}) {
	return request({
		url: '/community/astrology/personality/comments/participant-counts',
		method: 'POST',
		data: {
			dimension: params.dimension || '',
			typeKeys: params.typeKeys || []
		}
	})
}

/** 本命盘参数 → 解读列表：生成/读取某一分类的 AI 解读（配置级缓存）：POST /community/astrology/natal-interpretations */
export function generateNatalInterpretations(params = {}) {
	return request({
		url: '/community/astrology/natal-interpretations',
		method: 'POST',
		data: {
			category: params.category || 'sign',
			items: params.items || []
		},
		timeout: 240000
	})
}

/** 同步当前本命盘解读列表的评论类型与本人准入：POST /community/astrology/natal-interpretations/sync-membership */
export function syncNatalInterpretationMembership(params = {}) {
	return request({
		url: '/community/astrology/natal-interpretations/sync-membership',
		method: 'POST',
		data: { items: params.items || [] }
	})
}

/** 读取某个性格/人格房间的评论：GET /community/astrology/personality/comments */
export function getAstrologyPersonalityComments(params = {}) {
	return request({
		url: '/community/astrology/personality/comments',
		data: {
			dimension: params.dimension || '',
			typeKey: params.typeKey || '',
			page: params.page || 1,
			size: params.size || 20,
			sort: params.sort || 'hot'
		}
	})
}

/** 在当前用户自己的性格/人格房间发言或回复：POST /community/astrology/personality/comments/add */
export function addAstrologyPersonalityComment(params = {}) {
	return request({
		url: '/community/astrology/personality/comments/add',
		method: 'POST',
		data: {
			dimension: params.dimension || '',
			typeKey: params.typeKey || '',
			content: params.content || '',
			parentId: params.parentId || 0
		}
	})
}

/** 点赞 / 取消点赞一条性格人格评论：POST /community/astrology/personality/comments/{id}/like */
export function toggleAstrologyPersonalityCommentLike(params = {}) {
	return request({
		url: '/community/astrology/personality/comments/' + params.commentId + '/like',
		method: 'POST'
	})
}

/** 双人合盘 AI 解读（按盘式/盘面指纹在服务端缓存）：POST /community/synastry/reading */
export function getSynastryReading(params = {}) {
	return request({
		url: '/community/synastry/reading',
		method: 'POST',
		data: {
			scene: params.scene || '',
			cacheKey: params.cacheKey || '',
			summary: params.summary || ''
		},
		timeout: 180000
	})
}

/** MBTI：16 型静态资料（中文名 / 分组） */
export function getMbtiTypes() {
	return request({ url: '/community/mbti/types' })
}

/** MBTI：当前用户最新有效记录；没有时 result.found = false */
export function getMyMbti() {
	return request({ url: '/community/mbti/me' })
}

/** MBTI：手动选择人格类型并保存（旧记录逻辑删除） */
export function saveMbtiManual(typeCode) {
	return request({
		url: '/community/mbti/manual',
		method: 'POST',
		data: { typeCode }
	})
}

/** MBTI：提交 24 题答案；3:3 的维度会先返回 tieDimensions，补答 tie-xx 后再提交 */
export function submitMbtiTest(answers) {
	return request({
		url: '/community/mbti/test/submit',
		method: 'POST',
		data: { answers }
	})
}
