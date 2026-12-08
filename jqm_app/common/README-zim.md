# 即构 IM（ZIM）接入说明

用于**文字咨询**和**直播间公屏**的实时消息收发，覆盖以下端：

| 平台 | SDK | 状态 |
|---|---|---|
| iOS / Android / HarmonyOS（App） | 官方 UTS 插件 `uni_modules/zego-zim-uts`（2.26.0） | 已内置，需自定义基座 |
| H5 | 官方 Web SDK `libs/zim/zego-zim-web.js`（3.3.0） | 已内置 |
| 小程序 / nvue | —— | 未接入 |

## 一、涉及文件

| 文件 | 作用 |
|---|---|
| `uni_modules/zego-zim-uts/` | 即构官方 UTS 插件（Android/iOS/HarmonyOS/Web/小程序），含原生库 |
| `libs/zim/zego-zim-web.js` | H5 用官方 `zego-zim-web@3.3.0` UMD 构建 |
| `common/zim.js` | 平台适配 + 单例：登录、房间、发送、历史、消息/状态订阅、本地降级 |
| `api/zegoApi.js` | `getZimToken(userId, userName)` |
| `pages/live/chat.vue` | 文字咨询：单聊（PEER）实时收发 + 历史消息 |
| `pages/live/room.vue` | 直播间公屏：房间消息（ROOM）实时收发 |

两个页面只依赖 `common/zim.js` 暴露的方法，不直接碰 SDK；平台差异全部收在适配层里。

## 二、安装与构建（App 必读）

1. 插件已经在 `jqm_app/uni_modules/zego-zim-uts`，无需再下载；
2. 插件要求 **HBuilderX ≥ 4.27**（`package.json` 里 `engines.HBuilderX`），HarmonyOS 构建也依赖这个版本以上；
3. **必须打自定义基座**：插件带 Android `.so`/`aar`、iOS `xcframework`、HarmonyOS `.har`，标准基座里没有；云打包同样会带上；
4. HarmonyOS：用 `app-harmony` 平台构建，UTS 插件 2.26.0 起支持；
5. 插件本地体积约 136MB（Android 55MB / iOS 62MB / HarmonyOS 19MB）。如果想减小仓库体积，可以改用插件市场 **2.26.2**（Android/iOS 依赖改为构建时线上拉取，本地体积约 19MB）：
   - HBuilderX → 插件市场 → 搜索 `zego-zim-uts` → 下载并导入，覆盖当前目录即可，API 不变。

> 如果 App 端暂不接 IM，也可以先不打包 UTS 插件，此时 `common/zim.js` 会进入「本地模式」，页面不报错。

## 三、后端需要提供的 Token 接口

```
GET {baseUrl}/ai/test/zim-token?userId=xxx&userName=yyy
```

返回以下任意一种结构即可（客户端已兼容）：

```json
{ "token": "04AAAAA..." }
```

```json
{ "code": 0, "data": { "token": "04AAAAA..." } }
```

要点：

1. 用即构控制台的 **ServerSecret**（同一 AppID 下与 RTC 共用）在服务端生成 **ZIM Token**；
2. ZIM Token 和 RTC Token 是两套 payload，不能直接复用 `/ai/test/zego-token` 的返回值；
3. Token 有效期建议 24h 内，客户端收到 `onTokenWillExpire` 会自动重新拉取并 `renewToken`；
4. `baseUrl` 目前在 `api/zegoApi.js` 里是 `http://localhost:6600`，真机必须换成局域网/公网地址（手机上的 localhost 是手机自己）。

## 四、控制台配置

1. 在即构控制台为 AppID **1858989743** 开通「即时通讯 / In-app Chat」；
2. 鉴权方式选 **Token 鉴权**（推荐）；
3. 直播间公屏用 ZIM **房间（Room）** 消息，默认即可；
4. 如需房间消息离线补偿，再单独开启房间离线消息存储（非必需）。

如需换 AppID：改 `common/zim.js` 里的 `ZIM_APP_ID`。

## 五、用户身份

登录后请把真实用户写入本地（iOS/Android/HarmonyOS 的 `userID` 建议直接用业务用户 ID）：

```js
import { setZimUser } from '@/common/zim.js'
setZimUser(userId, nickname)
```

未设置时会生成并持久化一个 `guest_xxx` 身份（仅用于本地联调）。

## 六、会话映射

| 页面 | 会话类型 | conversationID |
|---|---|---|
| 文字咨询 `chat.vue` | 单聊 `PEER (0)` | 导师 userID（默认 `tutor_101`，可用 `?peerId=xxx` 覆盖） |
| 直播间 `room.vue` | 房间 `ROOM (1)` | `live_room_<id>`（由 `live.vue` 跳转时带 `id`；也可用 `?roomId=xxx` 覆盖） |

房间页顺序：`ensureZimLogin()` → `enterRoom(roomID)`（失败再 `joinRoom`）→ 收发房间消息；离开页面 `leaveRoom`。

## 七、平台适配层（`common/zim.js`）

| 能力 | App（UTS 插件） | H5（Web SDK） |
|---|---|---|
| 创建实例 | `UTS_ZIM.create({ appID, appSign })` | `window.ZIM.create({ appID })` |
| 登录 | `login(userID, { token, userName, customStatus, isOfflineLogin })` | `login(userID, { userName, token })` |
| 单聊消息回调 | `onPeerMessageReceived` | `on('messageReceived')` |
| 房间消息回调 | `onRoomMessageReceived` | `on('messageReceived')`（按 conversationType 区分） |
| 发送 | `sendMessage(msg, convID, type, { priority })` | 同左 |
| 历史 | `queryHistoryMessage(convID, type, { count, reverse })` | 同左（多传 mode: 0） |
| 进/退房 | `enterRoom` / `joinRoom` / `leaveRoom` | 同左 |

页面拿到的消息统一成 `{ conversationID, conversationType, message, senderUserID, direction, timestamp, messageID }`，所以两端的 UI 逻辑完全一致。

## 八、降级策略

以下情况状态置为 `local`，页面仍可正常使用（示例对话 + 本机可见的发送）：

- Token 接口不可用 / 返回空；
- 未安装对应平台 SDK（例如旧基座没带 UTS 插件）；
- SDK 初始化 / 登录失败。

`chat.vue` 顶部显示「本地模式」；`room.vue` 公屏上方显示「本地模式 · 未连接即构 IM」。后端就绪后自动变「在线」，无需改页面。

## 九、联调速查

1. 后端起好，确认 `/ai/test/zim-token` 返回 token（手机能访问的地址）；
2. HBuilderX → 运行 → 运行到手机或模拟器 → **制作自定义基座** 后再运行；
3. 两台设备（iPhone / Android / 鸿蒙均可）分别登录不同 `userID`；
4. 文字咨询页互相发消息；或两端进同一个直播间看公屏实时刷新；
5. 若报鉴权类错误（`100xxxx`）：先查 AppID 是否开通 IM、Token 是否按 ZIM 规则生成、Token 是否过期。

## 十、本地联调小开关

`common/zim.js` 顶部：

```js
const TOKEN_OVERRIDE = ''
```

填入控制台生成的临时 Token 可跳过后端接口直接验证收发（过期后清空）。
