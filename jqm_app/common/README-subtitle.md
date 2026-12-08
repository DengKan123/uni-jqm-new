# 数字人实时字幕说明

数字人页面 `pages/web-human/web-human.vue` 已经加了实时字幕：

- 字幕浮在视频画面底部：左侧是「数字人 / 我」角色标签，右侧是文本；
- 支持**流式**显示（增量拼接 + 光标），一句结束 4 秒后自动隐藏；
- 用户和数字人交替说话时自动切换角色；
- 开始/结束通话会清空字幕，不会串到下一轮。

## 字幕数据从哪来

页面同时接了 4 个入口，任意一个可用即可：

| 来源 | 说明 |
|---|---|
| `recvExperimentalAPI` | ZEGO AI Agent 优化版 Express SDK 的文本回调，`Cmd 3` = 用户 ASR，`Cmd 4` = 智能体回答（推荐） |
| 房间消息 | `IMRecvBroadcastMessage` / `IMRecvBarrageMessage` / `IMRecvCustomCommand` 里带字幕 JSON 时自动解析 |
| 字幕总线 | 业务层拿到文本后调用 `pushSubtitle()`，适合 WebSocket / ZIM / 后端轮询 |
| TTS 回显 | 页面里输入文字触发数字人朗读时，会立即把这句话作为「数字人」字幕显示 |

### 支持的报文格式

AI Agent 原生格式（Cmd 3 / 4）：

```json
{
  "Cmd": 4,
  "Data": {
    "MessageId": "1037244923",
    "Text": "你好呀！",
    "StartFlag": true,
    "EndFlag": false
  }
}
```

业务自定义格式：

```js
pushSubtitle({ role: 'agent', text: '你好呀', end: true, id: 'round_1' })
pushSubtitle({ role: 'user', text: '我想聊聊最近的事', end: true })
```

`Cmd 3` 的 `Text` 是全量 ASR 文本（支持纠错），`Cmd 4` 的 `Text` 是增量 LLM 文本，两种都做了对应处理。

## 后端如何接入（ZIM 通道，已接好）

数字人页面在「开始通话」后会：

1. 调用 ensureZimLogin() 登录 ZIM（身份取 zim_user，与直播间/文字咨询共用）；
2. enterZimRoom(roomId) 进入 ZIM 房间，
oomId 就是 RTC 房间号（默认 
oom_h5_001）；
3. 订阅 onZimMessage，把消息的 message / extendedData 交给字幕解析器；
4. 结束通话时退房、解绑。

后端只需要向这个 ZIM 房间发消息即可（也可以发 1v1 消息，客户端同样会解析）：

`	ext
SendRoomMessage(roomID = room_h5_001, messageText = 字幕 JSON)
`

字幕 JSON 用前面两种格式之一，例如：

`json
{Cmd:4,Data:{MessageId:m1,Text:你好呀,StartFlag:true,EndFlag:true}}
`

或业务自定义：

`json
{role:agent,text:你好呀,end:true,id:m1}
`

注意：

- 1v1 消息也可以，客户端不校验会话 ID，只解析符合字幕格式的内容；普通聊天文本会被忽略；
- 后端发消息用的 ZIM 账号需要在同一 AppID 下，并拥有该房间的发消息权限（或用 ZIM 服务端 API 直接发）；
- zim_user 建议在登录后通过 setZimUser(userId, nickname) 写成真实用户，方便后端按 userID 发 1v1 字幕。

## 后端如何接入（其他通道）

如果当前 Express SDK 版本收不到 `recvExperimentalAPI`（标准版 SDK 可能没有该回调），推荐后端转发：

1. 服务端订阅即构 AI Agent 的 ASR / LLM 文本回调（或在 `GetAgentInstanceMsgList` 里取对话内容）；
2. 通过 WebSocket 或即构 IM（ZIM）把文本推给客户端；
3. 客户端收到后调用：

```js
import { pushSubtitle } from '@/common/subtitle.js'

pushSubtitle({
  role: 'agent',       // 或 'user'
  text: '这一轮的新文本',
  end: true,           // 一句话结束
  id: 'round_' + seq   // 同一轮用同一个 id，便于增量判断
})
```

如果走 ZIM，在 `web-human.vue` 的 `onLoad` 里订阅 `onZimMessage`，把 `msg.message` 交给 `pushSubtitle` 即可（注意 ZIM 登录与直播间页面共用同一个 `zim_user`）。

## 本地自测

不开通 AI Agent 文本回调也能验证 UI：

1. 进入数字人页，点「开始数字人通话」；
2. 在输入框输入一句话并发送；
3. 视频底部会立即出现「数字人」字幕（TTS 回显），带流式光标，4 秒后自动消失。

## 代码位置

- 字幕 UI / 解析 / 状态机：`pages/web-human/web-human.vue` 中 `bindSubtitleEvents`、`handleSubtitlePayload`、`applySubtitle`、`scheduleSubtitleHide`；
- 事件订阅：`bindSubtitleEvents()` 在 `initEngine()` 之后调用；
- 字幕总线：`common/subtitle.js`。
