# 星盘（多盘式）

社区「星盘」入口对应的占星工具（排盘与盘式计算在本地完成，解读调用后端 AI），页面为 `pages/community/astrology-chart.vue`。

## 计算与数据

- 行星、宫位（Placidus，极区回退整宫制）、星座与轴点的天文计算来自 `circular-natal-horoscope-js@1.1.0`（Unlicense，许可见 `vendor/circular-natal-horoscope.LICENSE`）。当前版本已用 esbuild 打包成 ESM，便于 uni-app / H5 直接引用。
- `data.js` 中的星座、星体、宫位、相位与中文文案是为本页面编写的数据；主要城市坐标取市中心附近，找不到城市时可在表单里手动填写经纬度。
- 现代盘默认为十大行星 + 北交点 + 莉莉丝 + 上升/天顶；古典盘默认日月水金火木土 + 北交点 + 上升/天顶。可在设置中显示天王/海王/冥王、南交点与凯龙星。主要相位默认开启（合 6°、六合 3°、刑 5°、拱 5°、冲 5°），次要相位可在「全部相位」里单独开启并调整容许度（0–12°）。
- `interpretations.js` 保留旧版本地规则文案库，基础解读已改为 AI，不再把这里的文案作为页面内容展示。
- 档案保存在设备本地存储 `rikalm_astro_profiles_v1`，不涉及后端接口。
- `variants.js` 实现测测式盘式：天象、行运、三限（一日折一月）、次限（一日折一年）、月亮返照、太阳返照、太阳弧、法达、小限、重置盘与合盘。返照时间使用星体黄经回返的数值搜索求得。
- `skyEvents.js` 为天象页生成「今日星象」：扫描所选日期前后各一天（半小时步长 + 二分细化），列出月亮与传统七曜的合/六合/刑/拱/冲精确时刻、行星换座、月空亡开始/结束；按日期、地点与黄道制缓存，时间按档案所在地时区显示，月空亡只在传统七曜的主要相位口径下计算。
- 天象页的「更多星象解读」进入 `pages/community/astrology-sky-calendar.vue`：**进入时默认收起日历，只显示选中日所在的一周**，点「展开日历」显示整月。月历网格显示农历日、每日月座和节日标记（`skyCalendarMarks.js`：公历节日、农历节日、除夕和元旦/春节/端午/中秋/国庆等节假日；二十四节气先用 `sTermInfo` 定位、再用本地星历的太阳黄经边界校准到北京时间日期）；选中日期后显示农历、太阳星座与所有节日/节气标签，并支持月份切换/回今天。当天事件仍由 `buildSkyDayEvents` 计算，解读走新的 AI 场景 `sky-events`（`interpretAstrology` 返回 `{items:[{id,advice,text}]}`，后端按 `e1..eN` 短 id 校验与输入 events 对齐并要求 aspect/ingress 有 advice、featured 事件有完整 text，按选中日期缓存到 `community_astrology_reading`，缓存指纹带 `sky-events-v1`）。非月亮换座事件是 featured 重点天象，显示短文并可展开全文与「同类交流地 · N 测友正在讨论」；点击任一事件评论入口将事件标题同步到 `community_astrology_comment_type` 的 `sky` 类型（新标题自动加入，旧标题复用），并打开现有 `astrology-personality-comments` 详情页（`dimension=sky&typeKey=标题`）。sky 评论区登录用户都可参与，不要求本命/行运身份；人数仍由去重发评论/回复的用户数计算。
- 星盘参数面板按测测的四段结构：行星与四轴（十大行星 + 上升点/下降点/天底/天顶）、小行星与虚点（凯龙、谷神星、智神星、婚神星、灶神星、北交点、南交点、莉莉丝、福点、宿命点、东方点共 11 项）、相位表（12 列下三角矩阵 + 五类主要相位图例）和宫主星（宫头位置、守护星、飞入宫位）。福点按日生/夜生公式计算；宿命点、东方点按 Swiss Ephemeris 同款 Asc1/Asc2 球面三角公式计算。
- 行运参数页单独按参考图显示，顺序为「相位表 → 行星信息 → 小行星信息 → 宫主星」，标题为「行运盘参数」。行运行星、度数、逆行取 `overlayChart`，宫位一律用本命宫头 `houseIdForLongitude` 回填；行星信息是十大行星 + 上升/下降/天底/天顶 14 项，小行星信息是 11 项。行运相位表是「行运星体 × 本命星体」的完整 12×12 跨盘相位矩阵（不是本命的对称下三角，同名星体也可能有相位）；宫主星用本命宫头守护星，飞入位置取行运守护星的星座与本命宫位。打开参数页会通过 `POST /community/astrology/transit-params/snapshot` 把行星/小行星/相位/宫主星四段快照按真实登录用户 + 行运目标日期时间 + 盘面指纹写入 `community_astrology_param_snapshot`（见后端 `sql/community_astrology_param_snapshot_ddl.sql`），并在底部显示快照保存状态；接口未登录返回 401，不会使用演示账号。
- `asteroidEphemeris.js` 内置谷神星/智神星/婚神星/灶神星的离线黄经表：来自 Swiss Ephemeris 2.10.04 的 `seas_18.se1`，覆盖 1899-12-20 至 2101-01-15，每 2 天一个采样点并量化成 16 位。`asteroidPositions.js` 运行时用 Catmull-Rom 插值并据前后 0.5 天判断逆行；抽查 200 个随机时刻最大误差约 0.18′。运行时不需要原生 sweph。注意：这组派生数据沿用 Swiss Ephemeris 的 AGPL/商业授权口径，商用发布前需确认授权。
- `settings.js` 保存黄道制、宫位制、星体/虚点/小行星可见性、主要/次要相位开关与各自容许度；设置保存在 `rikalm_astro_chart_settings_v1`。
- 行运、太阳弧、合盘使用双盘叠加：主盘提供宫位框架，叠加盘提供第二组落点与跨盘相位。
- 合盘入口改为双人档案选择界面：点「合盘」先打开档案列表，没有档案时必须先添加；已有档案可任意选择，且必须选正好两位不同档案（先选的为主盘，后选的为合盘对象）后，点「选择完成」才进入合盘。再次点合盘可重选并修改主盘/对象顺序。
- `wheelSvg.js` 同时负责法达外环、小限外环与叠盘圆盘；符号使用内置字体子集，不依赖系统是否安装占星符号字体。
- `basicReadings.js` 做测测式「基础解读」的命中计算：本命用十大行星元素占比生成「物质型 / 动力型 / 社交型 / 情感型」元素分布；行运找行运过本命宫位与跨盘相位；次限/三限找推运盘内部相位并估算起止时间窗；日返/月返找返照盘当令落点。单次最多送 4 个命中，行运默认 3 张、次限 2 张、三限 3 张、日月返各 1 张首屏卡片，其余由「更多解读」展开。
- 本命基础解读还会按阳性（火/风）与阴性（土/水）星座占比生成「主动型 / 被动型」性格卡；性格卡与元素人格卡下方各有一个「同类评论区」。当前档案的基础解读出结果后会把 `polarityType`（active/passive）与 `elementType`（fire/earth/air/water）同步到后端；评论按 `(dimension, typeKey)` 分房，读取公开，登录且当前已同步身份匹配才能评论、回复或点赞。评论区默认 `sort=hot`，一级评论热度为 `like_count + reply_count*10 - 完整发布天数*2`；本命卡片的评论区只请求 `size=1` 展示热度最高的那条，并显示「全部」和「同类交流地 · N人在讨论」入口（N 为这个房间发过一级评论/回复的去重用户数，不显示类型名）。点击任意入口进入 `pages/community/astrology-personality-comments`：顶部是类型说明和 `全部评论（N）`，可切换「最热 / 最新」，可发一级评论、回复一级评论（统一挂到根评论并累加根评论 `reply_count`）、点赞/取消点赞（同一用户同一评论只记一次，记录在 `community_astrology_personality_comment_like`）。接口为 `POST /community/astrology/personality/member`、`GET /community/astrology/personality/comments?sort=hot|new`、`POST /community/astrology/personality/comments/add`、`POST /community/astrology/personality/comments/{id}/like`、`POST /community/astrology/personality/comments/participant-counts`；相关表见后端 `sql/community_astrology_personality_ddl.sql`（旧库迁移见 `community_astrology_personality_comment_hot_migration.sql`）。
- 本命基础解读的 `natal-elements` JSON 现在同时写 `summary`（元素人格解读）与 `polaritySummary`（主动/被动性格倾向解读），性格卡和元素人格卡各自展示自己的那一段并共用「全文」展开；缓存指纹额外带 `natal-elements-polarity-v1`，旧的只有单段正文的缓存不会被误当作新结果。后端还会把 `polarityProfile` 的占比一起送进提示词，要求两段分别引用太阳、月亮、上升中的真实落点。
- 行运基础解读的卡片标签（如 `成长↑`、`思维↑`）现在就是「同类交流地」的房间类型：基础解读出来后前端把所有合法标签同步到 `POST /community/astrology/comment-types/transit/sync`，后端在 `community_astrology_comment_type`（维度 `transit`，`type_key` 直接使用标签）首次见到某标签时加入，之后再遇到同一标签直接查已有行；同时把当前用户的全部行运标签写入 `community_astrology_comment_member` 作为发言/回复/点赞准入（再次同步会整体替换旧标签）。卡片底部只显示「同类交流地 · N人在讨论」：N 来自 `POST /community/astrology/personality/comments/participant-counts`，是当前用户行运标签对应房间中去重后的发评论/回复人数（点赞不算）；页面不再把类型名写进入口。点击进入同一个 `astrology-personality-comments` 详情页（`dimension=transit&typeKey=标签`）；右上角其余标签也可点击进入对应类型。未同步该标签的用户只能浏览不能互动；无标签的旧缓存卡片仍回退去社区。类型字典/准入表见后端 `sql/community_astrology_comment_types_ddl.sql`。
- 「基础解读」通过 `/community/astrology/interpret` 的 `scene=basic-cards` / `scene=natal-elements` 生成结构化 JSON 卡片；「AI 深度解读」用 `scene=deep`。深度解读使用 `json_schema` 强制返回 `{personality, career, love, marriage, wealth}` 五个主题的正文，并同时返回 `sections`（性格 / 事业 / 爱情 / 婚姻 / 财富）给前端五个标签页切换，`text` 仍保留带【主题】标题的可读合并文本兼容旧调用。结构化请求优先使用百炼 `response_format=json_schema`，不支持时回退 `json_object`，并对返回做宽松 JSON 解析后规范化、最多重试 3 次。返回值含输入/输出/缓存 token 与估算费用。失败时保留明确错误提示，不伪造 AI 文本。
- 解读写入 `community_astrology_reading`（见后端 `sql/community_astrology_reading_ddl.sql`），按 `user_id + scene + cache_date + chart_hash` 缓存：基础解读命中当天缓存直接返回、不重复调用模型；深度解读也会在首次生成后缓存，用户点击「重新生成」时带 `regenerate=true` 绕过缓存并更新同一条记录。`cache_date` 是日级 key：推运/行运/返照取所选日期，本命取生成当天；`chart_hash` 由不含时分的日级盘面指纹 `cacheKey` 计算，同一天内只改时间仍会读到同一份解读。深度解读的缓存指纹额外带 `deep-sections-v1`，旧的单段深度缓存不会被新五主题结构误用。
- 每次进入星盘页、从其他页面返回，或从「深度解读」切回「基础解读」时，页面都会先调用只读的 `POST /community/astrology/basic-reading`（当前登录用户 + `scene` + `cacheDate` + `cacheKey`）找今天已写库的基础解读：`found=true` 直接展示、不调用模型；`found=false` 才调用 `/community/astrology/interpret` 生成并写回。只读查询和生成都要求有效登录态，使用后端当前真实登录用户 ID 查库，不会回退到演示账号或匿名 0；登录失效时返回 401，前端统一回到登录页。
- 当前最低价模型取 `ai_model` 表中的 `qwen3.7-flash`（标准价：输入 0.2 元/百万 tokens、缓存输入 0.04 元/百万、输出 0.8 元/百万，输入 <=32k 档）。结构化基础解读实测约 ¥0.00027–0.00067/次（本命元素摘要最便宜，行运/推运 4 张卡片更高）；实际以百炼账单为准。

## 字体

`static/fonts/astro-symbols-main.woff2` 是 Noto Sans Symbols（wght 500）的子集，覆盖星座、行星、凯龙、南北交点、莉莉丝等符号；`astro-symbols.woff2` 是 Noto Sans Symbols 2 的太阳符号子集。两者以相同 family 名、不同 `unicode-range` 注册，SIL Open Font License 1.1，许可见 `static/fonts/astro-symbols.LICENSE.txt`。页面 CSS 直接加载它们；盘面 SVG 以内嵌 base64 的方式带上同一组 `@font-face`，避免 Android 系统字体缺少占星符号。
