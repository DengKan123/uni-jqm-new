# 即构 ZIM 接入说明

> 业务页面应从 `@/common/im/index.js` 导入，`common/zim.js` 是 ZIM 供应商内部实现，不建议直接引用。

项目统一使用 HBuilderX / DCloud 插件市场的 UTS 插件：

```text
uni_modules/zego-zim-uts
```

不再使用本地 `libs/zim/zego-zim-web.js`。

## 平台支持

| 平台 | 实现 |
|---|---|
| Android / iOS / HarmonyOS App | `zego-zim-uts` 原生 UTS 插件 |
| H5 | `zego-zim-uts` 的 Web 实现（插件内部依赖 `zego-zim-web`） |
| 微信小程序 | `zego-zim-uts` 的 `mp-weixin` 实现 |

> App 必须使用包含 `zego-zim-uts` 的**自定义调试基座**，标准基座不包含该原生插件。

## 代码入口

- `common/zim.js`：唯一适配层，页面不直接接触 SDK。
- `api/zegoApi.js`：`getZimToken(userId, userName)` 获取 ZIM Token。
- `pages/community/ai-chat.vue`：AI 文本聊天，机器人单聊。
- `pages/live/chat.vue` / `room.vue`：直播单聊/房间消息。

## 使用方式

```js
import {
	ensureImLogin,
	onImMessage,
	sendImText,
	IM_CONV
} from '@/common/im/index.js'

await ensureImLogin()
sendImText('你好', '@RBT#community_2', IM_CONV.PEER)
```

## 后端 Token 接口

```text
GET {baseUrl}/ai/test/zim-token?userId=xxx&userName=yyy
```

返回：

```json
{ "success": true, "code": 200, "data": { "token": "04AAAAA..." } }
```

`baseUrl` 在 `api/zegoApi.js`，App 真机需改成电脑局域网 IP。

## 自定义基座

1. HBuilderX 安装/启用 `zego-zim-uts` 插件；
2. 运行 → 运行到手机或模拟器 → 制作自定义调试基座；
3. 勾选全部原生插件后构建；
4. 使用自定义基座运行。
