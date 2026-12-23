/**
 * 社区 MBTI 题库：四个维度各 6 题，A 计左字母，B 计右字母。
 * 若某一维度 3:3，后端会返回 tieDimensions，页面用下面的加测题再加问一题。
 */

export const MBTI_DIMENSIONS = [
	{ key: 'EI', left: 'E', right: 'I', leftName: '外向', rightName: '内向', start: 1, end: 6 },
	{ key: 'SN', left: 'S', right: 'N', leftName: '实感', rightName: '直觉', start: 7, end: 12 },
	{ key: 'TF', left: 'T', right: 'F', leftName: '思考', rightName: '情感', start: 13, end: 18 },
	{ key: 'JP', left: 'J', right: 'P', leftName: '判断', rightName: '感知', start: 19, end: 24 }
]

export const MBTI_QUESTIONS = [
	{ id: '1', dimension: 'EI', prompt: '周末终于到了，你更想怎么度过？', options: ['约上朋友，出去探索好玩的地方。', '待在自己的小世界，享受独处时光。'] },
	{ id: '2', dimension: 'EI', prompt: '来到一个陌生的聚会，你通常会？', options: ['主动寻找话题，认识新朋友。', '先观察周围，等别人来找我聊天。'] },
	{ id: '3', dimension: 'EI', prompt: '遇到一件超级开心的事情，你会？', options: ['第一时间分享给身边的人。', '自己先享受这份快乐。'] },
	{ id: '4', dimension: 'EI', prompt: '忙碌了一整天，什么最能让你恢复能量？', options: ['找朋友聊聊天，一起放松。', '戴上耳机，安静地待一会儿。'] },
	{ id: '5', dimension: 'EI', prompt: '在多人讨论中，你更习惯？', options: ['边说边思考，灵感自然出现。', '在脑海里整理好思路再开口。'] },
	{ id: '6', dimension: 'EI', prompt: '如果突然拥有一天完全自由的时间？', options: ['看看有没有朋友可以一起出门。', '终于可以不被打扰地做自己的事。'] },
	{ id: '7', dimension: 'SN', prompt: '看完一部电影，你更容易记住？', options: ['精彩的画面、台词和剧情细节。', '故事背后的寓意和隐藏线索。'] },
	{ id: '8', dimension: 'SN', prompt: '学习一项新技能时，你更喜欢？', options: ['跟着具体案例一步步操作。', '先理解原理，再探索不同玩法。'] },
	{ id: '9', dimension: 'SN', prompt: '如果让你描述未来的自己，你会想到？', options: ['具体的工作、住所和生活状态。', '各种充满可能性的人生剧本。'] },
	{ id: '10', dimension: 'SN', prompt: '朋友分享一个创业想法时，你首先关注？', options: ['需要多少钱，具体怎么实现。', '它未来可能发展成什么样子。'] },
	{ id: '11', dimension: 'SN', prompt: '旅行时，什么更容易吸引你？', options: ['当地的美食、建筑和自然风景。', '城市背后的故事和文化想象。'] },
	{ id: '12', dimension: 'SN', prompt: '面对一个需要解决的问题，你更倾向于？', options: ['从过去的经验中寻找有效方法。', '尝试一个从未用过的新思路。'] },
	{ id: '13', dimension: 'TF', prompt: '好朋友向你倾诉烦恼，你通常会先？', options: ['帮他分析问题，寻找解决办法。', '理解他的感受，给予情绪支持。'] },
	{ id: '14', dimension: 'TF', prompt: '当你和别人产生分歧时，你更在意？', options: ['双方的观点是否合理、有依据。', '双方的感受是否被充分理解。'] },
	{ id: '15', dimension: 'TF', prompt: '如果朋友问你新买的衣服好不好看？', options: ['给出真实、具体的评价。', '顾及对方的心情，委婉表达建议。'] },
	{ id: '16', dimension: 'TF', prompt: '团队需要做一个重要决定，你更看重？', options: ['客观数据和整体效率。', '成员的需求和决定带来的影响。'] },
	{ id: '17', dimension: 'TF', prompt: '当原则和人情发生冲突时，你更倾向于？', options: ['按照统一的标准处理。', '根据个人处境灵活考虑。'] },
	{ id: '18', dimension: 'TF', prompt: '以下哪种夸奖更让你开心？', options: ['你思路清晰，判断问题很准确。', '你很懂别人，总能让人感到温暖。'] },
	{ id: '19', dimension: 'JP', prompt: '准备一场旅行，你通常会？', options: ['提前做好攻略，安排每天的行程。', '定好大致方向，剩下的随心而定。'] },
	{ id: '20', dimension: 'JP', prompt: '面对一项有截止日期的任务，你更习惯？', options: ['提前拆分任务，按计划逐步完成。', '根据当下状态安排，集中精力完成。'] },
	{ id: '21', dimension: 'JP', prompt: '原本安排好的计划突然改变，你会？', options: ['希望尽快重新确定安排。', '顺势而为，看看会有什么新发现。'] },
	{ id: '22', dimension: 'JP', prompt: '面对多个心仪的选择，你更喜欢？', options: ['尽快做出决定，安心进行下一步。', '保留选择空间，等待更多可能。'] },
	{ id: '23', dimension: 'JP', prompt: '你理想中的一天是怎样的？', options: ['有清晰的安排，完成计划很有成就感。', '没有固定的安排，随时可以改变想法。'] },
	{ id: '24', dimension: 'JP', prompt: '如果人生是一本正在书写的小说，你希望？', options: ['有明确的主线，逐渐走向期待的结局。', '保持开放的剧情，下一章永远充满惊喜。'] }
]

const MBTI_TIE_QUESTIONS = {
	EI: { id: 'tie-ei', prompt: '在一场需要你出席的活动中，你更期待？', options: ['主动认识一些新朋友，让气氛热起来。', '和熟悉的人待在一起，慢慢聊几句。'] },
	SN: { id: 'tie-sn', prompt: '朋友提出一个全新的计划时，你最先想到？', options: ['具体需要准备什么，第一步怎么开始。', '这件事可能带来哪些意想不到的变化。'] },
	TF: { id: 'tie-tf', prompt: '一条重要但对朋友很严格的规定，你更倾向？', options: ['既然规则已经定下，就应该执行。', '先了解朋友的实际难处，再一起想办法。'] },
	JP: { id: 'tie-jp', prompt: '出发前一晚，你的行李通常是什么状态？', options: ['早就按清单收好，第二天直接出发。', '明天出门前再看心情和需要带什么。'] }
}

export function mbtiTieQuestion(dimension) {
	const item = MBTI_TIE_QUESTIONS[dimension] || MBTI_TIE_QUESTIONS.EI
	return Object.assign({ dimension, isTie: true }, item)
}
