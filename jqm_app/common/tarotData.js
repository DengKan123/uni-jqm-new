/**
 * 智慧卡牌库与牌阵定义。
 * 卡面采用公有领域的 Rider–Waite–Smith (1909) 图像，名称为中文常用译名。
 * 这里只放前端展示需要的数据；AI 解读时只发送牌名、位置与正逆位。
 */
export const TAROT_CARDS = [
  {
    "id": "m00",
    "name": "愚者",
    "nameEn": "The Fool",
    "arcana": "major",
    "suit": "",
    "number": "0",
    "image": "/static/tarot/cards/m00.jpg",
    "uprightKeywords": [
      "新的开始",
      "自由",
      "冒险",
      "纯真"
    ],
    "reversedKeywords": [
      "鲁莽",
      "逃避",
      "缺乏计划",
      "冒进"
    ],
    "uprightText": "带着好奇迈出第一步，允许自己以初学者的心态探索未知，意外会带来新的可能。",
    "reversedText": "冲动或逃避责任时先看清风险，再决定是否出发。"
  },
  {
    "id": "m01",
    "name": "魔术师",
    "nameEn": "The Magician",
    "arcana": "major",
    "suit": "",
    "number": "1",
    "image": "/static/tarot/cards/m01.jpg",
    "uprightKeywords": [
      "显化",
      "行动力",
      "资源整合",
      "自信"
    ],
    "reversedKeywords": [
      "空谈",
      "操控",
      "技能不足",
      "时机未到"
    ],
    "uprightText": "你已经拥有所需的工具，集中意志把想法变成行动，资源会向你靠拢。",
    "reversedText": "留意言行不一或过度操控，先把基础技能和计划补牢。"
  },
  {
    "id": "m02",
    "name": "女祭司",
    "nameEn": "The High Priestess",
    "arcana": "major",
    "suit": "",
    "number": "2",
    "image": "/static/tarot/cards/m02.jpg",
    "uprightKeywords": [
      "直觉",
      "潜意识",
      "静观",
      "智慧"
    ],
    "reversedKeywords": [
      "忽视直觉",
      "封闭",
      "情绪压抑",
      "秘密浮现"
    ],
    "uprightText": "答案暂时藏在喧闹之外，安静下来倾听直觉，比急于行动更有力量。",
    "reversedText": "不要压下内心的声音；被忽略的感受或秘密正在等待被看见。"
  },
  {
    "id": "m03",
    "name": "皇后",
    "nameEn": "The Empress",
    "arcana": "major",
    "suit": "",
    "number": "3",
    "image": "/static/tarot/cards/m03.jpg",
    "uprightKeywords": [
      "丰盛",
      "滋养",
      "创造力",
      "感受力"
    ],
    "reversedKeywords": [
      "过度付出",
      "依赖",
      "创造力受阻",
      "忽视自己"
    ],
    "uprightText": "用温柔和耐心照顾自己在乎的人与事，创造力会自然生长。",
    "reversedText": "先回头照顾自己；过度付出或依赖别人会消耗你的能量。"
  },
  {
    "id": "m04",
    "name": "皇帝",
    "nameEn": "The Emperor",
    "arcana": "major",
    "suit": "",
    "number": "4",
    "image": "/static/tarot/cards/m04.jpg",
    "uprightKeywords": [
      "秩序",
      "责任",
      "结构",
      "掌控"
    ],
    "reversedKeywords": [
      "固执",
      "控制欲",
      "权威失衡",
      "缺乏规划"
    ],
    "uprightText": "建立清晰的规则和边界，以稳定、负责的方式掌握局面。",
    "reversedText": "警惕僵化与控制；真正的秩序来自弹性，而非把一切抓得太紧。"
  },
  {
    "id": "m05",
    "name": "教皇",
    "nameEn": "The Hierophant",
    "arcana": "major",
    "suit": "",
    "number": "5",
    "image": "/static/tarot/cards/m05.jpg",
    "uprightKeywords": [
      "传统",
      "指引",
      "信念",
      "学习"
    ],
    "reversedKeywords": [
      "教条",
      "挑战传统",
      "信念冲突",
      "盲从"
    ],
    "uprightText": "向经验、导师或成熟的体系学习，找到能安放自己的价值框架。",
    "reversedText": "不要因为习惯或权威而盲从，问问自己真正相信的是什么。"
  },
  {
    "id": "m06",
    "name": "恋人",
    "nameEn": "The Lovers",
    "arcana": "major",
    "suit": "",
    "number": "6",
    "image": "/static/tarot/cards/m06.jpg",
    "uprightKeywords": [
      "选择",
      "契合",
      "爱",
      "价值观"
    ],
    "reversedKeywords": [
      "关系失衡",
      "犹豫",
      "价值冲突",
      "逃避选择"
    ],
    "uprightText": "遵从内心真正的价值做出选择，有意义的连接建立于坦诚与契合。",
    "reversedText": "关系或选择出现拉扯时，别回避沟通，也别忽略自己的底线。"
  },
  {
    "id": "m07",
    "name": "战车",
    "nameEn": "The Chariot",
    "arcana": "major",
    "suit": "",
    "number": "7",
    "image": "/static/tarot/cards/m07.jpg",
    "uprightKeywords": [
      "意志",
      "前进",
      "掌控",
      "胜利"
    ],
    "reversedKeywords": [
      "失控",
      "方向不明",
      "内耗",
      "急躁"
    ],
    "uprightText": "方向明确后稳住缰绳，以坚定和自律推动局面向前。",
    "reversedText": "先别猛踩油门；方向混乱或用力过猛只会带来内耗。"
  },
  {
    "id": "m08",
    "name": "力量",
    "nameEn": "Strength",
    "arcana": "major",
    "suit": "",
    "number": "8",
    "image": "/static/tarot/cards/m08.jpg",
    "uprightKeywords": [
      "勇气",
      "温柔的力量",
      "自制",
      "坚持"
    ],
    "reversedKeywords": [
      "自我怀疑",
      "情绪失控",
      "逞强",
      "精疲力竭"
    ],
    "uprightText": "真正的强大不是压制，而是以耐心、勇气和温柔驯服内心的猛兽。",
    "reversedText": "不要硬撑或苛责自己，承认脆弱，才能真正恢复力量。"
  },
  {
    "id": "m09",
    "name": "隐士",
    "nameEn": "The Hermit",
    "arcana": "major",
    "suit": "",
    "number": "9",
    "image": "/static/tarot/cards/m09.jpg",
    "uprightKeywords": [
      "独处",
      "内省",
      "寻找真相",
      "智慧"
    ],
    "reversedKeywords": [
      "孤立",
      "封闭",
      "逃避人群",
      "过度分析"
    ],
    "uprightText": "暂时离开喧闹，独自梳理思绪，内在的微光会指引方向。",
    "reversedText": "独处若变成孤立，就会困住自己；别把所有事都藏在心里。"
  },
  {
    "id": "m10",
    "name": "命运之轮",
    "nameEn": "Wheel of Fortune",
    "arcana": "major",
    "suit": "",
    "number": "10",
    "image": "/static/tarot/cards/m10.jpg",
    "uprightKeywords": [
      "转机",
      "周期",
      "变化",
      "顺势而为"
    ],
    "reversedKeywords": [
      "停滞",
      "抗拒变化",
      "时运不济",
      "重复模式"
    ],
    "uprightText": "变化正在到来，放下对旧节奏的执着，顺势把握新的转机。",
    "reversedText": "局面似乎卡住了，试着看见重复出现的模式，而非只等待运气。"
  },
  {
    "id": "m11",
    "name": "正义",
    "nameEn": "Justice",
    "arcana": "major",
    "suit": "",
    "number": "11",
    "image": "/static/tarot/cards/m11.jpg",
    "uprightKeywords": [
      "公平",
      "因果",
      "真相",
      "理性决策"
    ],
    "reversedKeywords": [
      "偏颇",
      "逃避责任",
      "纠纷",
      "失衡"
    ],
    "uprightText": "客观看待事实与责任，做出经得起良心的决定，平衡会回到你身边。",
    "reversedText": "某种失衡或偏见需要被正视，别再为自己的选择寻找借口。"
  },
  {
    "id": "m12",
    "name": "倒吊人",
    "nameEn": "The Hanged Man",
    "arcana": "major",
    "suit": "",
    "number": "12",
    "image": "/static/tarot/cards/m12.jpg",
    "uprightKeywords": [
      "换位思考",
      "暂停",
      "放下控制",
      "顿悟"
    ],
    "reversedKeywords": [
      "无谓牺牲",
      "固执",
      "停滞",
      "逃避行动"
    ],
    "uprightText": "换个角度看待困境，暂停并非浪费时间，而是让新的理解浮现。",
    "reversedText": "如果牺牲没有意义，就停止自我感动；行动才能打破停滞。"
  },
  {
    "id": "m13",
    "name": "死神",
    "nameEn": "Death",
    "arcana": "major",
    "suit": "",
    "number": "13",
    "image": "/static/tarot/cards/m13.jpg",
    "uprightKeywords": [
      "结束",
      "蜕变",
      "放下",
      "新的开始"
    ],
    "reversedKeywords": [
      "抗拒改变",
      "拖延结束",
      "旧模式反复",
      "缓慢过渡"
    ],
    "uprightText": "允许旧的一页结束，清理不再适合你的东西，新的生命正在萌芽。",
    "reversedText": "你或许正在抗拒必然的结束，但拖延只会让转变更加漫长。"
  },
  {
    "id": "m14",
    "name": "节制",
    "nameEn": "Temperance",
    "arcana": "major",
    "suit": "",
    "number": "14",
    "image": "/static/tarot/cards/m14.jpg",
    "uprightKeywords": [
      "平衡",
      "调和",
      "耐心",
      "适度"
    ],
    "reversedKeywords": [
      "失衡",
      "过度",
      "急躁",
      "不协调"
    ],
    "uprightText": "把不同的力量调和在一起，保持耐心和分寸，节奏自然会顺畅。",
    "reversedText": "检视自己是否用力过度或失去节奏，回到中庸与协调之中。"
  },
  {
    "id": "m15",
    "name": "恶魔",
    "nameEn": "The Devil",
    "arcana": "major",
    "suit": "",
    "number": "15",
    "image": "/static/tarot/cards/m15.jpg",
    "uprightKeywords": [
      "束缚",
      "欲望",
      "执念",
      "阴影"
    ],
    "reversedKeywords": [
      "挣脱束缚",
      "看清执念",
      "恢复自由",
      "面对阴影"
    ],
    "uprightText": "看见让你上瘾或受困的模式，承认欲望，才有可能重新拿回选择权。",
    "reversedText": "锁链正在松动，当你愿意看清执念，就能慢慢走回自由。"
  },
  {
    "id": "m16",
    "name": "高塔",
    "nameEn": "The Tower",
    "arcana": "major",
    "suit": "",
    "number": "16",
    "image": "/static/tarot/cards/m16.jpg",
    "uprightKeywords": [
      "突变",
      "打破旧结构",
      "觉醒",
      "清理"
    ],
    "reversedKeywords": [
      "避免更大的崩塌",
      "延迟改变",
      "内在震荡",
      "重建"
    ],
    "uprightText": "不牢靠的结构正在崩塌，看似突然的冲击其实在清理必须改变的部分。",
    "reversedText": "变化未必以轰然的方式出现，内在的震动同样需要被认真对待。"
  },
  {
    "id": "m17",
    "name": "星星",
    "nameEn": "The Star",
    "arcana": "major",
    "suit": "",
    "number": "17",
    "image": "/static/tarot/cards/m17.jpg",
    "uprightKeywords": [
      "希望",
      "疗愈",
      "灵感",
      "信念"
    ],
    "reversedKeywords": [
      "失望",
      "自我怀疑",
      "灵感枯竭",
      "失去信心"
    ],
    "uprightText": "在风雨之后仍保留一颗向光的心，疗愈正在安静发生，请相信未来。",
    "reversedText": "希望感暂时变淡时，先照顾自己的失望，不必逼自己立刻乐观。"
  },
  {
    "id": "m18",
    "name": "月亮",
    "nameEn": "The Moon",
    "arcana": "major",
    "suit": "",
    "number": "18",
    "image": "/static/tarot/cards/m18.jpg",
    "uprightKeywords": [
      "潜意识",
      "幻象",
      "不安",
      "梦境"
    ],
    "reversedKeywords": [
      "迷雾散去",
      "真相浮现",
      "克服恐惧",
      "焦虑缓解"
    ],
    "uprightText": "眼前未必全是真相，感受与梦境正在提示你尚未看清的部分。",
    "reversedText": "迷雾会慢慢散开，面对恐惧后，事实会比想象更清楚。"
  },
  {
    "id": "m19",
    "name": "太阳",
    "nameEn": "The Sun",
    "arcana": "major",
    "suit": "",
    "number": "19",
    "image": "/static/tarot/cards/m19.jpg",
    "uprightKeywords": [
      "喜悦",
      "成功",
      "活力",
      "清明"
    ],
    "reversedKeywords": [
      "短暂低落",
      "过度乐观",
      "延迟的成功",
      "能量耗损"
    ],
    "uprightText": "敞开心感受当下的喜悦与活力，事情正朝向明亮、清晰的方向发展。",
    "reversedText": "光亮暂时被云遮住，别透支自己；真实感受比强撑笑容重要。"
  },
  {
    "id": "m20",
    "name": "审判",
    "nameEn": "Judgement",
    "arcana": "major",
    "suit": "",
    "number": "20",
    "image": "/static/tarot/cards/m20.jpg",
    "uprightKeywords": [
      "唤醒",
      "复盘",
      "宽恕",
      "重生"
    ],
    "reversedKeywords": [
      "自我批判",
      "逃避召唤",
      "无法放下过去",
      "犹豫不决"
    ],
    "uprightText": "回头诚实地看见走过的路，原谅过去的自己，回应内心新的召唤。",
    "reversedText": "反复自责不会让你自由；承认过去，同时允许自己重新选择。"
  },
  {
    "id": "m21",
    "name": "世界",
    "nameEn": "The World",
    "arcana": "major",
    "suit": "",
    "number": "21",
    "image": "/static/tarot/cards/m21.jpg",
    "uprightKeywords": [
      "圆满",
      "完成",
      "整合",
      "新阶段"
    ],
    "reversedKeywords": [
      "未完成",
      "收尾拖延",
      "缺乏闭环",
      "继续前行"
    ],
    "uprightText": "一个阶段已经完整，把经历整合成属于你的智慧，迎接新的循环。",
    "reversedText": "还有一些事情没有真正收尾，勇敢完成最后一步，再向前走。"
  },
  {
    "id": "c01",
    "name": "圣杯王牌",
    "nameEn": "Ace of Cups",
    "arcana": "minor",
    "suit": "圣杯",
    "number": "1",
    "image": "/static/tarot/cards/c01.jpg",
    "uprightKeywords": [
      "新感情",
      "直觉",
      "情绪流动",
      "爱"
    ],
    "reversedKeywords": [
      "情感阻塞",
      "空虚",
      "难以表达",
      "失望"
    ],
    "uprightText": "让真实的情感流动起来，新的爱或灵感正在向心里注入。",
    "reversedText": "感受被堵住时，先允许自己承认脆弱，别用忙碌掩盖需要。"
  },
  {
    "id": "c02",
    "name": "圣杯二",
    "nameEn": "Two of Cups",
    "arcana": "minor",
    "suit": "圣杯",
    "number": "2",
    "image": "/static/tarot/cards/c02.jpg",
    "uprightKeywords": [
      "相互吸引",
      "伙伴关系",
      "和解",
      "契合"
    ],
    "reversedKeywords": [
      "关系失衡",
      "分歧",
      "冷战",
      "自我疏离"
    ],
    "uprightText": "双方的心正在靠近，真诚的连接与和解将带来平衡。",
    "reversedText": "关系里出现落差时，别急着猜对方的心思，试着把感受说清楚。"
  },
  {
    "id": "c03",
    "name": "圣杯三",
    "nameEn": "Three of Cups",
    "arcana": "minor",
    "suit": "圣杯",
    "number": "3",
    "image": "/static/tarot/cards/c03.jpg",
    "uprightKeywords": [
      "友谊",
      "庆祝",
      "团体",
      "共享"
    ],
    "reversedKeywords": [
      "社交疲惫",
      "小团体",
      "流言",
      "孤独"
    ],
    "uprightText": "与朋友分享喜悦，集体的支持会成为你温暖的后盾。",
    "reversedText": "热闹的聚会也可能让人更疲惫，留意哪些关系真正让你感到连接。"
  },
  {
    "id": "c04",
    "name": "圣杯四",
    "nameEn": "Four of Cups",
    "arcana": "minor",
    "suit": "圣杯",
    "number": "4",
    "image": "/static/tarot/cards/c04.jpg",
    "uprightKeywords": [
      "冷淡",
      "满足现状",
      "犹豫",
      "错过机会"
    ],
    "reversedKeywords": [
      "重新觉察",
      "走出低潮",
      "接受帮助",
      "新的兴趣"
    ],
    "uprightText": "眼前并非没有机会，只是情绪暂时提不起兴趣；给心一点空间。",
    "reversedText": "从低落的情绪里抬起头，愿意伸手接住身边的好意，机会还在。"
  },
  {
    "id": "c05",
    "name": "圣杯五",
    "nameEn": "Five of Cups",
    "arcana": "minor",
    "suit": "圣杯",
    "number": "5",
    "image": "/static/tarot/cards/c05.jpg",
    "uprightKeywords": [
      "失落",
      "遗憾",
      "悲伤",
      "关注失去"
    ],
    "reversedKeywords": [
      "接受与疗愈",
      "回头看拥有的",
      "走出悲伤",
      "修复关系"
    ],
    "uprightText": "先允许自己为失去的事物难过，悲伤需要被看见而不是被催促。",
    "reversedText": "回头看看仍留在你身边的支持，疗愈正从接纳开始。"
  },
  {
    "id": "c06",
    "name": "圣杯六",
    "nameEn": "Six of Cups",
    "arcana": "minor",
    "suit": "圣杯",
    "number": "6",
    "image": "/static/tarot/cards/c06.jpg",
    "uprightKeywords": [
      "怀旧",
      "童年",
      "纯真",
      "旧友重逢"
    ],
    "reversedKeywords": [
      "沉溺过去",
      "无法释怀",
      "向前看",
      "旧事重提"
    ],
    "uprightText": "熟悉的记忆带来温暖，让它滋养你，而不是把你留在过去。",
    "reversedText": "反复怀念过去或许是在回避现在，温柔地向它告别。"
  },
  {
    "id": "c07",
    "name": "圣杯七",
    "nameEn": "Seven of Cups",
    "arcana": "minor",
    "suit": "圣杯",
    "number": "7",
    "image": "/static/tarot/cards/c07.jpg",
    "uprightKeywords": [
      "选择",
      "幻想",
      "多种可能",
      "迷茫"
    ],
    "reversedKeywords": [
      "看清现实",
      "过度幻想",
      "选择困难",
      "集中目标"
    ],
    "uprightText": "许多诱人的选项摆在眼前，先分清想象与真正想要的东西。",
    "reversedText": "选择太多时，回到现实条件与内心价值，逐一排除不合适的。"
  },
  {
    "id": "c08",
    "name": "圣杯八",
    "nameEn": "Eight of Cups",
    "arcana": "minor",
    "suit": "圣杯",
    "number": "8",
    "image": "/static/tarot/cards/c08.jpg",
    "uprightKeywords": [
      "离开",
      "寻找更深意义",
      "放下",
      "远行"
    ],
    "reversedKeywords": [
      "犹豫离开",
      "害怕改变",
      "回归",
      "藕断丝连"
    ],
    "uprightText": "你正在离开已经无法满足自己的状态，去寻找更真实的意义。",
    "reversedText": "离开并不容易，心中的犹豫值得被听见，但别让它永远替你做决定。"
  },
  {
    "id": "c09",
    "name": "圣杯九",
    "nameEn": "Nine of Cups",
    "arcana": "minor",
    "suit": "圣杯",
    "number": "9",
    "image": "/static/tarot/cards/c09.jpg",
    "uprightKeywords": [
      "满足",
      "愿望达成",
      "享受",
      "情绪丰足"
    ],
    "reversedKeywords": [
      "表面满足",
      "自满",
      "不快乐",
      "过度放纵"
    ],
    "uprightText": "享受已经拥有的丰盈，允许自己感受满足与喜悦。",
    "reversedText": "外在的拥有未必等于内心的快乐，问问自己真正缺的是什么。"
  },
  {
    "id": "c10",
    "name": "圣杯十",
    "nameEn": "Ten of Cups",
    "arcana": "minor",
    "suit": "圣杯",
    "number": "10",
    "image": "/static/tarot/cards/c10.jpg",
    "uprightKeywords": [
      "家庭幸福",
      "圆满",
      "情感归属",
      "和谐"
    ],
    "reversedKeywords": [
      "家庭摩擦",
      "表面和谐",
      "价值不合",
      "疏离"
    ],
    "uprightText": "重要的关系正处于和谐丰盛的阶段，珍惜彼此在身边的时间。",
    "reversedText": "别为了表面的和睦压住真实感受，坦诚沟通才能修复距离。"
  },
  {
    "id": "c11",
    "name": "圣杯侍从",
    "nameEn": "Page of Cups",
    "arcana": "minor",
    "suit": "圣杯",
    "number": "11",
    "image": "/static/tarot/cards/c11.jpg",
    "uprightKeywords": [
      "情感讯息",
      "敏感",
      "幻想",
      "新开始"
    ],
    "reversedKeywords": [
      "情绪不成熟",
      "逃避感受",
      "过度敏感",
      "幻想破灭"
    ],
    "uprightText": "一条关于情感的新消息可能到来，保持敏感但也保持清醒。",
    "reversedText": "别让想象替现实做决定，照顾情绪，同时核实事实。"
  },
  {
    "id": "c12",
    "name": "圣杯骑士",
    "nameEn": "Knight of Cups",
    "arcana": "minor",
    "suit": "圣杯",
    "number": "12",
    "image": "/static/tarot/cards/c12.jpg",
    "uprightKeywords": [
      "浪漫",
      "邀约",
      "追随内心",
      "理想主义"
    ],
    "reversedKeywords": [
      "不切实际",
      "情绪化",
      "空头承诺",
      "失望"
    ],
    "uprightText": "一份浪漫的邀约或新的情感体验正在靠近，勇敢追随内心。",
    "reversedText": "美丽的承诺需要行动兑现，别让理想化的期待替你忽视现实。"
  },
  {
    "id": "c13",
    "name": "圣杯王后",
    "nameEn": "Queen of Cups",
    "arcana": "minor",
    "suit": "圣杯",
    "number": "13",
    "image": "/static/tarot/cards/c13.jpg",
    "uprightKeywords": [
      "共情",
      "体贴",
      "情感成熟",
      "直觉"
    ],
    "reversedKeywords": [
      "情绪淹没",
      "过度依赖",
      "讨好",
      "忽略边界"
    ],
    "uprightText": "以温柔的共情接住自己和他人，但记得保留情绪边界。",
    "reversedText": "别把他人的情绪都当成自己的责任，适当退回来照顾自己。"
  },
  {
    "id": "c14",
    "name": "圣杯国王",
    "nameEn": "King of Cups",
    "arcana": "minor",
    "suit": "圣杯",
    "number": "14",
    "image": "/static/tarot/cards/c14.jpg",
    "uprightKeywords": [
      "情绪稳定",
      "包容",
      "智慧",
      "关怀"
    ],
    "reversedKeywords": [
      "情绪压抑",
      "操控情感",
      "冷漠",
      "情绪失衡"
    ],
    "uprightText": "在情绪风暴中保持稳定和包容，用成熟的方式关心他人。",
    "reversedText": "平静的外表下可能有被压抑的波澜；让感受被表达，而非控制别人。"
  },
  {
    "id": "s01",
    "name": "宝剑王牌",
    "nameEn": "Ace of Swords",
    "arcana": "minor",
    "suit": "宝剑",
    "number": "1",
    "image": "/static/tarot/cards/s01.jpg",
    "uprightKeywords": [
      "清晰",
      "真相",
      "新想法",
      "突破"
    ],
    "reversedKeywords": [
      "混乱",
      "难以决策",
      "误解",
      "信息不完整"
    ],
    "uprightText": "拨开迷雾，一个清晰的想法或真相将带来决定性的突破。",
    "reversedText": "信息还不完整时别急着下结论，让思绪落地再行动。"
  },
  {
    "id": "s02",
    "name": "宝剑二",
    "nameEn": "Two of Swords",
    "arcana": "minor",
    "suit": "宝剑",
    "number": "2",
    "image": "/static/tarot/cards/s02.jpg",
    "uprightKeywords": [
      "两难",
      "回避选择",
      "权衡",
      "暂时平衡"
    ],
    "reversedKeywords": [
      "打破僵局",
      "看清现实",
      "信息过载",
      "被迫决定"
    ],
    "uprightText": "摆在你面前的是两难选择，别永远停在权衡里，先看清自己的底线。",
    "reversedText": "有些决定拖得越久越沉重；打破回避，接受必须选边的事实。"
  },
  {
    "id": "s03",
    "name": "宝剑三",
    "nameEn": "Three of Swords",
    "arcana": "minor",
    "suit": "宝剑",
    "number": "3",
    "image": "/static/tarot/cards/s03.jpg",
    "uprightKeywords": [
      "心碎",
      "悲伤",
      "真相",
      "疗愈开始"
    ],
    "reversedKeywords": [
      "修复",
      "释放痛苦",
      "压抑情绪",
      "缓慢疗愈"
    ],
    "uprightText": "痛苦或失望需要被承认，允许泪水流出来，疗愈才真正开始。",
    "reversedText": "不必假装已经不痛；当你愿意释放，伤口会慢慢愈合。"
  },
  {
    "id": "s04",
    "name": "宝剑四",
    "nameEn": "Four of Swords",
    "arcana": "minor",
    "suit": "宝剑",
    "number": "4",
    "image": "/static/tarot/cards/s04.jpg",
    "uprightKeywords": [
      "休息",
      "恢复",
      "暂停",
      "冥想"
    ],
    "reversedKeywords": [
      "重新行动",
      "疲劳未消",
      "焦虑失眠",
      "被迫停下"
    ],
    "uprightText": "现在最重要的不是继续冲刺，而是允许自己安静地恢复。",
    "reversedText": "休息过后可以重新出发，但别在还没恢复时催自己立刻振作。"
  },
  {
    "id": "s05",
    "name": "宝剑五",
    "nameEn": "Five of Swords",
    "arcana": "minor",
    "suit": "宝剑",
    "number": "5",
    "image": "/static/tarot/cards/s05.jpg",
    "uprightKeywords": [
      "冲突",
      "胜负",
      "自尊",
      "代价"
    ],
    "reversedKeywords": [
      "和解",
      "放下争斗",
      "反思",
      "余波未平"
    ],
    "uprightText": "争执中就算赢了道理，也可能输了关系；想清楚真正值得争取的是什么。",
    "reversedText": "放下无谓的争胜，回头看看这场冲突真正伤到了哪里。"
  },
  {
    "id": "s06",
    "name": "宝剑六",
    "nameEn": "Six of Swords",
    "arcana": "minor",
    "suit": "宝剑",
    "number": "6",
    "image": "/static/tarot/cards/s06.jpg",
    "uprightKeywords": [
      "过渡",
      "离开困境",
      "疗愈旅程",
      "平静"
    ],
    "reversedKeywords": [
      "无法放下",
      "反复",
      "行程延误",
      "带着旧伤前行"
    ],
    "uprightText": "你正驶离一段艰难的水域，允许旅程缓慢而安静地展开。",
    "reversedText": "身体在往前走，心却还留在原地；先照顾好未愈的伤。"
  },
  {
    "id": "s07",
    "name": "宝剑七",
    "nameEn": "Seven of Swords",
    "arcana": "minor",
    "suit": "宝剑",
    "number": "7",
    "image": "/static/tarot/cards/s07.jpg",
    "uprightKeywords": [
      "策略",
      "隐瞒",
      "灵活",
      "独行"
    ],
    "reversedKeywords": [
      "坦诚",
      "秘密暴露",
      "自欺",
      "调整方法"
    ],
    "uprightText": "用一点巧思独自应对局面，但别让捷径变成对自己的隐瞒。",
    "reversedText": "躲藏或自欺正在增加负担，坦白与调整方法会更轻松。"
  },
  {
    "id": "s08",
    "name": "宝剑八",
    "nameEn": "Eight of Swords",
    "arcana": "minor",
    "suit": "宝剑",
    "number": "8",
    "image": "/static/tarot/cards/s08.jpg",
    "uprightKeywords": [
      "局限",
      "自我设限",
      "困住",
      "无力感"
    ],
    "reversedKeywords": [
      "打破束缚",
      "新视角",
      "重获自由",
      "仍是心结"
    ],
    "uprightText": "困住你的未必是真实的墙，而是反复告诉自己的限制。",
    "reversedText": "相信你拥有移动的能力，试着换一种说法看待自己。"
  },
  {
    "id": "s09",
    "name": "宝剑九",
    "nameEn": "Nine of Swords",
    "arcana": "minor",
    "suit": "宝剑",
    "number": "9",
    "image": "/static/tarot/cards/s09.jpg",
    "uprightKeywords": [
      "焦虑",
      "噩梦",
      "担忧",
      "内耗"
    ],
    "reversedKeywords": [
      "走出焦虑",
      "寻求帮助",
      "恐惧过度",
      "夜晚难安"
    ],
    "uprightText": "忧虑在脑海里被放大了许多倍，别独自在黑暗中反复想象。",
    "reversedText": "把担心说出来或写下来，寻求支持，恐惧会失去一部分力量。"
  },
  {
    "id": "s10",
    "name": "宝剑十",
    "nameEn": "Ten of Swords",
    "arcana": "minor",
    "suit": "宝剑",
    "number": "10",
    "image": "/static/tarot/cards/s10.jpg",
    "uprightKeywords": [
      "结束",
      "触底",
      "放下",
      "黎明前"
    ],
    "reversedKeywords": [
      "复原",
      "最坏已过",
      "抗拒结束",
      "缓慢恢复"
    ],
    "uprightText": "一个痛苦的循环走到了尽头，放下已经发生的事，你正在接近黎明。",
    "reversedText": "最糟的部分已经过去，虽然复原缓慢，但请允许自己一点点恢复。"
  },
  {
    "id": "s11",
    "name": "宝剑侍从",
    "nameEn": "Page of Swords",
    "arcana": "minor",
    "suit": "宝剑",
    "number": "11",
    "image": "/static/tarot/cards/s11.jpg",
    "uprightKeywords": [
      "好奇",
      "观察",
      "新消息",
      "机敏"
    ],
    "reversedKeywords": [
      "言辞尖刻",
      "多疑",
      "消息不实",
      "思虑不周"
    ],
    "uprightText": "保持好奇与敏锐，用清醒的头脑观察正在发生的事情。",
    "reversedText": "别让多疑或锋利的话语伤人，先确认消息真伪再开口。"
  },
  {
    "id": "s12",
    "name": "宝剑骑士",
    "nameEn": "Knight of Swords",
    "arcana": "minor",
    "suit": "宝剑",
    "number": "12",
    "image": "/static/tarot/cards/s12.jpg",
    "uprightKeywords": [
      "果断",
      "迅速",
      "直接",
      "追逐真相"
    ],
    "reversedKeywords": [
      "鲁莽",
      "好辩",
      "冲动",
      "方向不明"
    ],
    "uprightText": "想清楚之后就果断行动，用速度和直接推进局面。",
    "reversedText": "快并不总是好，冲出去之前先确认自己在追什么。"
  },
  {
    "id": "s13",
    "name": "宝剑王后",
    "nameEn": "Queen of Swords",
    "arcana": "minor",
    "suit": "宝剑",
    "number": "13",
    "image": "/static/tarot/cards/s13.jpg",
    "uprightKeywords": [
      "清醒",
      "独立",
      "洞察",
      "表达"
    ],
    "reversedKeywords": [
      "尖锐",
      "冷漠",
      "过度批判",
      "情绪化判断"
    ],
    "uprightText": "保持清醒的头脑和诚实的表达，你能看清表象背后的逻辑。",
    "reversedText": "诚实不等于刻薄，别让防御性的批判隔开了真实连接。"
  },
  {
    "id": "s14",
    "name": "宝剑国王",
    "nameEn": "King of Swords",
    "arcana": "minor",
    "suit": "宝剑",
    "number": "14",
    "image": "/static/tarot/cards/s14.jpg",
    "uprightKeywords": [
      "理性",
      "权威",
      "判断",
      "原则"
    ],
    "reversedKeywords": [
      "专断",
      "冷酷",
      "滥用逻辑",
      "失去客观"
    ],
    "uprightText": "以理性、原则和清晰的判断稳住局面，说真话也承担责任。",
    "reversedText": "不要让逻辑变成压迫他人的武器，听听感受的声音。"
  },
  {
    "id": "w01",
    "name": "权杖王牌",
    "nameEn": "Ace of Wands",
    "arcana": "minor",
    "suit": "权杖",
    "number": "1",
    "image": "/static/tarot/cards/w01.jpg",
    "uprightKeywords": [
      "灵感",
      "新机会",
      "激情",
      "行动"
    ],
    "reversedKeywords": [
      "延迟",
      "动力不足",
      "计划受阻",
      "灵感落空"
    ],
    "uprightText": "一股新的热情正在点燃，抓住闪现的灵感，迈出第一步。",
    "reversedText": "热情若迟迟落不了地，先检查自己是否在等待一个不会来的完美时机。"
  },
  {
    "id": "w02",
    "name": "权杖二",
    "nameEn": "Two of Wands",
    "arcana": "minor",
    "suit": "权杖",
    "number": "2",
    "image": "/static/tarot/cards/w02.jpg",
    "uprightKeywords": [
      "规划",
      "选择方向",
      "远见",
      "等待"
    ],
    "reversedKeywords": [
      "计划不周",
      "犹豫",
      "缺乏远见",
      "空间焦虑"
    ],
    "uprightText": "站在更高的位置审视选择，把愿景转成实际可走的路线。",
    "reversedText": "你可能困在设想里太久，信息不足时就先做一个小范围试验。"
  },
  {
    "id": "w03",
    "name": "权杖三",
    "nameEn": "Three of Wands",
    "arcana": "minor",
    "suit": "权杖",
    "number": "3",
    "image": "/static/tarot/cards/w03.jpg",
    "uprightKeywords": [
      "拓展",
      "合作",
      "远航",
      "等待成果"
    ],
    "reversedKeywords": [
      "延误",
      "眼光短浅",
      "合作受阻",
      "期待落空"
    ],
    "uprightText": "你的行动正在打开更大的世界，保持耐心，让视野与计划一起扩张。",
    "reversedText": "进展比预期慢时，别急着放弃；检查合作或方向是否有盲点。"
  },
  {
    "id": "w04",
    "name": "权杖四",
    "nameEn": "Four of Wands",
    "arcana": "minor",
    "suit": "权杖",
    "number": "4",
    "image": "/static/tarot/cards/w04.jpg",
    "uprightKeywords": [
      "庆祝",
      "稳定",
      "归属",
      "收获"
    ],
    "reversedKeywords": [
      "庆祝延迟",
      "家庭矛盾",
      "缺乏稳定",
      "过度求稳"
    ],
    "uprightText": "值得庆祝的阶段到来，与重要的人分享成果，并享受眼前的安稳。",
    "reversedText": "表面的安稳未必让人安心，检查自己是否忽略了真正的归属感。"
  },
  {
    "id": "w05",
    "name": "权杖五",
    "nameEn": "Five of Wands",
    "arcana": "minor",
    "suit": "权杖",
    "number": "5",
    "image": "/static/tarot/cards/w05.jpg",
    "uprightKeywords": [
      "竞争",
      "冲突",
      "切磋",
      "各执己见"
    ],
    "reversedKeywords": [
      "化解冲突",
      "回避竞争",
      "内耗",
      "争执升级"
    ],
    "uprightText": "不同意见正在碰撞，把它当作切磋而非对抗，找出真正值得坚持的事。",
    "reversedText": "争执若只消耗彼此，就暂时退一步，换个方式表达立场。"
  },
  {
    "id": "w06",
    "name": "权杖六",
    "nameEn": "Six of Wands",
    "arcana": "minor",
    "suit": "权杖",
    "number": "6",
    "image": "/static/tarot/cards/w06.jpg",
    "uprightKeywords": [
      "胜利",
      "认可",
      "荣耀",
      "进展"
    ],
    "reversedKeywords": [
      "缺少认可",
      "自满",
      "失败延迟",
      "光环褪色"
    ],
    "uprightText": "努力正在得到看见，大方接受肯定，同时别忘记继续前行。",
    "reversedText": "如果没有得到期待的掌声，不要否定自己，也不必靠掌声确认价值。"
  },
  {
    "id": "w07",
    "name": "权杖七",
    "nameEn": "Seven of Wands",
    "arcana": "minor",
    "suit": "权杖",
    "number": "7",
    "image": "/static/tarot/cards/w07.jpg",
    "uprightKeywords": [
      "防守",
      "坚持",
      "立场",
      "保护成果"
    ],
    "reversedKeywords": [
      "疲于防守",
      "压力过大",
      "失去阵地",
      "放弃抵抗"
    ],
    "uprightText": "你已经走到需要守住成果的阶段，站稳立场，别让外界动摇你的信心。",
    "reversedText": "长期防备会透支自己，分辨哪些战场值得留下。"
  },
  {
    "id": "w08",
    "name": "权杖八",
    "nameEn": "Eight of Wands",
    "arcana": "minor",
    "suit": "权杖",
    "number": "8",
    "image": "/static/tarot/cards/w08.jpg",
    "uprightKeywords": [
      "迅速",
      "消息",
      "行动",
      "进展"
    ],
    "reversedKeywords": [
      "延误",
      "信息混乱",
      "行动受阻",
      "方向偏航"
    ],
    "uprightText": "事情会加速推进，保持专注，让消息和行动迅速流动起来。",
    "reversedText": "进展被打乱时先核对信息，别在焦虑中朝错误方向猛冲。"
  },
  {
    "id": "w09",
    "name": "权杖九",
    "nameEn": "Nine of Wands",
    "arcana": "minor",
    "suit": "权杖",
    "number": "9",
    "image": "/static/tarot/cards/w09.jpg",
    "uprightKeywords": [
      "韧性",
      "警觉",
      "坚持到底",
      "边界"
    ],
    "reversedKeywords": [
      "疲惫",
      "多疑",
      "防卫过度",
      "快撑不住"
    ],
    "uprightText": "你已经走了很远，再坚持一下，同时记得保护好自己的边界。",
    "reversedText": "你可能已经太累了，别把所有防备都扛在肩上，允许自己休息。"
  },
  {
    "id": "w10",
    "name": "权杖十",
    "nameEn": "Ten of Wands",
    "arcana": "minor",
    "suit": "权杖",
    "number": "10",
    "image": "/static/tarot/cards/w10.jpg",
    "uprightKeywords": [
      "重担",
      "责任",
      "负荷",
      "收尾"
    ],
    "reversedKeywords": [
      "卸下负担",
      "过劳",
      "难以放手",
      "学会求助"
    ],
    "uprightText": "你承担着许多责任，快到最后一步；确认哪些重量其实不必由你一个人扛。",
    "reversedText": "放下不属于你的负担并不代表失败，学会分工与求助。"
  },
  {
    "id": "w11",
    "name": "权杖侍从",
    "nameEn": "Page of Wands",
    "arcana": "minor",
    "suit": "权杖",
    "number": "11",
    "image": "/static/tarot/cards/w11.jpg",
    "uprightKeywords": [
      "热忱",
      "新想法",
      "消息",
      "探索"
    ],
    "reversedKeywords": [
      "三分钟热度",
      "拖延",
      "坏消息",
      "缺乏方向"
    ],
    "uprightText": "一个充满火花的新尝试正在召唤你，带着好奇去探索。",
    "reversedText": "热情来得快去得也快时，为自己找一个小小的落地点。"
  },
  {
    "id": "w12",
    "name": "权杖骑士",
    "nameEn": "Knight of Wands",
    "arcana": "minor",
    "suit": "权杖",
    "number": "12",
    "image": "/static/tarot/cards/w12.jpg",
    "uprightKeywords": [
      "冒险",
      "行动",
      "冲动",
      "追求"
    ],
    "reversedKeywords": [
      "鲁莽",
      "急躁",
      "半途而废",
      "冲突"
    ],
    "uprightText": "大胆而迅速地追求想要的目标，用行动突破停滞。",
    "reversedText": "冲劲若失去方向，会变成鲁莽；先确认目标，再出发。"
  },
  {
    "id": "w13",
    "name": "权杖王后",
    "nameEn": "Queen of Wands",
    "arcana": "minor",
    "suit": "权杖",
    "number": "13",
    "image": "/static/tarot/cards/w13.jpg",
    "uprightKeywords": [
      "自信",
      "温暖",
      "决心",
      "魅力"
    ],
    "reversedKeywords": [
      "嫉妒",
      "自我怀疑",
      "控制欲",
      "缺乏安全感"
    ],
    "uprightText": "相信自己的吸引力与决断力，以热情和真诚带领局面。",
    "reversedText": "当不安浮现时，别用控制或比较来证明自己。"
  },
  {
    "id": "w14",
    "name": "权杖国王",
    "nameEn": "King of Wands",
    "arcana": "minor",
    "suit": "权杖",
    "number": "14",
    "image": "/static/tarot/cards/w14.jpg",
    "uprightKeywords": [
      "远见",
      "领导力",
      "魄力",
      "开创"
    ],
    "reversedKeywords": [
      "独断",
      "急躁",
      "滥用权力",
      "目标过高"
    ],
    "uprightText": "以清晰的愿景和魄力开辟新局，你的行动具有感染力。",
    "reversedText": "警惕因为急于掌控而忽视他人感受，真正的领导是让众人一起前进。"
  },
  {
    "id": "p01",
    "name": "星币王牌",
    "nameEn": "Ace of Pentacles",
    "arcana": "minor",
    "suit": "星币",
    "number": "1",
    "image": "/static/tarot/cards/p01.jpg",
    "uprightKeywords": [
      "新机会",
      "物质基础",
      "务实",
      "播种"
    ],
    "reversedKeywords": [
      "机会流失",
      "财务压力",
      "计划受阻",
      "物质焦虑"
    ],
    "uprightText": "一个现实可行的新机会正在出现，踏实播下种子，它会逐渐生长。",
    "reversedText": "机会需要落地才能发芽，先整理现实条件，别被焦虑牵着走。"
  },
  {
    "id": "p02",
    "name": "星币二",
    "nameEn": "Two of Pentacles",
    "arcana": "minor",
    "suit": "星币",
    "number": "2",
    "image": "/static/tarot/cards/p02.jpg",
    "uprightKeywords": [
      "平衡",
      "灵活",
      "分配",
      "多线进行"
    ],
    "reversedKeywords": [
      "失衡",
      "过载",
      "应接不暇",
      "财务混乱"
    ],
    "uprightText": "在不同责任之间灵活调节，保持节奏比一味加班更重要。",
    "reversedText": "当事情多到失去平衡，先排出轻重缓急，而不是继续硬撑。"
  },
  {
    "id": "p03",
    "name": "星币三",
    "nameEn": "Three of Pentacles",
    "arcana": "minor",
    "suit": "星币",
    "number": "3",
    "image": "/static/tarot/cards/p03.jpg",
    "uprightKeywords": [
      "协作",
      "技艺",
      "认可",
      "稳步建设"
    ],
    "reversedKeywords": [
      "配合不佳",
      "品质不足",
      "缺乏认可",
      "返工"
    ],
    "uprightText": "你的专业与用心会被看见，和可信任的伙伴一起稳步建设。",
    "reversedText": "如果合作或品质出了问题，及时调整流程，而不是独自硬扛。"
  },
  {
    "id": "p04",
    "name": "星币四",
    "nameEn": "Four of Pentacles",
    "arcana": "minor",
    "suit": "星币",
    "number": "4",
    "image": "/static/tarot/cards/p04.jpg",
    "uprightKeywords": [
      "保守",
      "掌控",
      "储蓄",
      "安全感"
    ],
    "reversedKeywords": [
      "过度抓紧",
      "慷慨放手",
      "物质焦虑",
      "失去安全感"
    ],
    "uprightText": "守住重要的资源，建立安全感；同时别让抓得太紧取代了生活的流动。",
    "reversedText": "过度控制反而带来焦虑，试着在安全感与慷慨之间找到余地。"
  },
  {
    "id": "p05",
    "name": "星币五",
    "nameEn": "Five of Pentacles",
    "arcana": "minor",
    "suit": "星币",
    "number": "5",
    "image": "/static/tarot/cards/p05.jpg",
    "uprightKeywords": [
      "匮乏",
      "孤立",
      "困境",
      "需要帮助"
    ],
    "reversedKeywords": [
      "转机",
      "接受援助",
      "走出困境",
      "仍旧担忧"
    ],
    "uprightText": "你正感到匮乏或孤立，但不必独自承担；求助并不丢脸。",
    "reversedText": "困境里仍有光，别人的帮助正在靠近，也请相信你自己的韧性。"
  },
  {
    "id": "p06",
    "name": "星币六",
    "nameEn": "Six of Pentacles",
    "arcana": "minor",
    "suit": "星币",
    "number": "6",
    "image": "/static/tarot/cards/p06.jpg",
    "uprightKeywords": [
      "慷慨",
      "给予与接受",
      "支持",
      "平衡"
    ],
    "reversedKeywords": [
      "不对等",
      "接受帮助",
      "附加条件",
      "亏欠感"
    ],
    "uprightText": "在给予和接受之间保持平衡，你的慷慨会流回你身上。",
    "reversedText": "留意关系中的不对劲等或附加条件，接受帮助也不必带着亏欠。"
  },
  {
    "id": "p07",
    "name": "星币七",
    "nameEn": "Seven of Pentacles",
    "arcana": "minor",
    "suit": "星币",
    "number": "7",
    "image": "/static/tarot/cards/p07.jpg",
    "uprightKeywords": [
      "耐心",
      "长期投入",
      "评估",
      "等待收获"
    ],
    "reversedKeywords": [
      "急躁",
      "回报不足",
      "投资失衡",
      "重新评估"
    ],
    "uprightText": "已经付出的努力正在积累，给它时间，同时定期检查方向。",
    "reversedText": "如果投入迟迟没有回报，重新评估策略，但别因急躁而全盘否定。"
  },
  {
    "id": "p08",
    "name": "星币八",
    "nameEn": "Eight of Pentacles",
    "arcana": "minor",
    "suit": "星币",
    "number": "8",
    "image": "/static/tarot/cards/p08.jpg",
    "uprightKeywords": [
      "专注",
      "练习",
      "技艺提升",
      "勤勉"
    ],
    "reversedKeywords": [
      "敷衍",
      "缺乏进步",
      "完美主义",
      "重复劳动"
    ],
    "uprightText": "专注练习一项技艺，细水长流的坚持会带来真正的进步。",
    "reversedText": "别用机械的忙碌掩盖缺乏方向；也别用完美主义苛责自己。"
  },
  {
    "id": "p09",
    "name": "星币九",
    "nameEn": "Nine of Pentacles",
    "arcana": "minor",
    "suit": "星币",
    "number": "9",
    "image": "/static/tarot/cards/p09.jpg",
    "uprightKeywords": [
      "独立",
      "丰足",
      "自律",
      "享受成果"
    ],
    "reversedKeywords": [
      "过度消费",
      "依赖他人",
      "表面富足",
      "自满"
    ],
    "uprightText": "你有能力享受自己努力得来的丰足，也请继续保持自律。",
    "reversedText": "外在的丰足需要内在的踏实相配，别用消费填补不安。"
  },
  {
    "id": "p10",
    "name": "星币十",
    "nameEn": "Ten of Pentacles",
    "arcana": "minor",
    "suit": "星币",
    "number": "10",
    "image": "/static/tarot/cards/p10.jpg",
    "uprightKeywords": [
      "富足",
      "传承",
      "家庭",
      "长期稳定"
    ],
    "reversedKeywords": [
      "家庭财务问题",
      "短视",
      "根基不稳",
      "传承纠纷"
    ],
    "uprightText": "长期的积累会为家庭与未来带来稳定，记得分享和传承。",
    "reversedText": "检查长期计划与家庭关系中的隐患，别只看眼前收益。"
  },
  {
    "id": "p11",
    "name": "星币侍从",
    "nameEn": "Page of Pentacles",
    "arcana": "minor",
    "suit": "星币",
    "number": "11",
    "image": "/static/tarot/cards/p11.jpg",
    "uprightKeywords": [
      "学习",
      "新技能",
      "务实计划",
      "专注"
    ],
    "reversedKeywords": [
      "拖延",
      "半途而废",
      "缺少计划",
      "精力分散"
    ],
    "uprightText": "带着踏实的态度学习新技能，每一次小小的练习都在夯实未来。",
    "reversedText": "如果计划总是搁置，先缩小目标，让自己真正开始并坚持。"
  },
  {
    "id": "p12",
    "name": "星币骑士",
    "nameEn": "Knight of Pentacles",
    "arcana": "minor",
    "suit": "星币",
    "number": "12",
    "image": "/static/tarot/cards/p12.jpg",
    "uprightKeywords": [
      "稳健",
      "勤恳",
      "坚持",
      "可靠"
    ],
    "reversedKeywords": [
      "固执",
      "停滞",
      "过于谨慎",
      "缺乏弹性"
    ],
    "uprightText": "一步一个脚印地完成该做的事，稳健与耐心会赢得信任。",
    "reversedText": "别让谨慎变成原地踏步，适时调整方法并接受一点变化。"
  },
  {
    "id": "p13",
    "name": "星币王后",
    "nameEn": "Queen of Pentacles",
    "arcana": "minor",
    "suit": "星币",
    "number": "13",
    "image": "/static/tarot/cards/p13.jpg",
    "uprightKeywords": [
      "务实",
      "照顾",
      "富足",
      "慷慨"
    ],
    "reversedKeywords": [
      "过度操心",
      "物质焦虑",
      "忽视自己",
      "控制欲"
    ],
    "uprightText": "用务实的方式照顾自己与所爱的人，丰盛会因分享而流动。",
    "reversedText": "关心别人之前先照顾好自己，别把所有压力都揽在身上。"
  },
  {
    "id": "p14",
    "name": "星币国王",
    "nameEn": "King of Pentacles",
    "arcana": "minor",
    "suit": "星币",
    "number": "14",
    "image": "/static/tarot/cards/p14.jpg",
    "uprightKeywords": [
      "稳定",
      "成功",
      "管理",
      "丰盛"
    ],
    "reversedKeywords": [
      "贪婪",
      "固执",
      "过于看重物质",
      "管理失衡"
    ],
    "uprightText": "你已建立起稳定的基础，以成熟的管理与远见守住成果。",
    "reversedText": "重新审视自己与物质的关系，真正的丰盛不该以控制或贪婪为代价。"
  }
]

export const TAROT_CARD_MAP = TAROT_CARDS.reduce((map, card) => { map[card.id] = card; return map }, {})

export const TAROT_SPREADS = [
  {
    "id": "single",
    "name": "单牌指引",
    "shortName": "单牌",
    "symbol": "✦",
    "count": 1,
    "positions": [
      "此刻的指引"
    ],
    "desc": "快速获得一个聚焦的当下指引"
  },
  {
    "id": "yes-no",
    "name": "是或否",
    "shortName": "是非",
    "symbol": "☽",
    "count": 1,
    "positions": [
      "答案"
    ],
    "desc": "面对明确选择时，看清当下的能量偏向"
  },
  {
    "id": "three-card",
    "name": "过去 · 现在 · 未来",
    "shortName": "时间之流",
    "symbol": "◇",
    "count": 3,
    "positions": [
      "过去",
      "现在",
      "未来"
    ],
    "desc": "把一段处境读成完整的故事"
  },
  {
    "id": "three-cards",
    "name": "三牌阵",
    "shortName": "三牌阵",
    "symbol": "✧",
    "count": 3,
    "positions": [
      "处境",
      "阻碍",
      "建议"
    ],
    "desc": "梳理处境，找到眼前可以做的调整"
  },
  {
    "id": "cross",
    "name": "十字牌阵",
    "shortName": "十字",
    "symbol": "✧",
    "count": 5,
    "positions": [
      "处境",
      "挑战",
      "建议",
      "基础",
      "结果"
    ],
    "desc": "更深入地看清处境、挑战与前路"
  },
  {
    "id": "lovers-cross",
    "name": "恋人十字",
    "shortName": "恋人十字",
    "symbol": "♡",
    "count": 6,
    "positions": [
      "你",
      "伴侣",
      "连接",
      "暗流",
      "建议",
      "潜力"
    ],
    "desc": "探索关系中的你我、联结与可能"
  },
  {
    "id": "secret-crush",
    "name": "暗恋牌阵",
    "shortName": "暗恋",
    "symbol": "✶",
    "count": 5,
    "positions": [
      "对方的感受",
      "是否追求",
      "未来潜力",
      "其他人",
      "指引"
    ],
    "desc": "关于心动的犹豫与下一步的指引"
  },
  {
    "id": "voice-of-heart",
    "name": "心声牌阵",
    "shortName": "心声",
    "symbol": "♢",
    "count": 8,
    "positions": [
      "你的想法",
      "对方想法",
      "你的期待",
      "对方期待",
      "内在印象",
      "外在印象",
      "阻碍",
      "建议"
    ],
    "desc": "细看两个人内心的期待与连接"
  }
]

export const TAROT_SPREAD_MAP = TAROT_SPREADS.reduce((map, spread) => { map[spread.id] = spread; return map }, {})
