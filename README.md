# Nexus Command Center

[![License: GPL-3.0-only](https://img.shields.io/badge/License-GPLv3-blue.svg)](LICENSE)

Nexus is a local-first, conversation-driven personal project dashboard. ChatGPT and Dot manage project records in Notion; Nexus reads those records and presents them as a configurable web dashboard. Users can self-host Nexus on their own computer.

**V0.1.6 · New to Nexus** — local dashboard with an optional read-only Notion adapter. Demo mode remains the default.

## 第一次使用｜New to Nexus

把下面这段话发给 **ChatGPT 或 Dot**。从找到你的第一张项目卡，到在另一个会话里继续工作，每次只做一步。

```text
我想开始使用 Nexus：https://github.com/yxywdb/nexus-command-center
请先读取同一版本的 README.md、onboarding/GUIDE.md 和 onboarding/new-to-nexus.json，带我开始或继续 New to Nexus，每次只给一个可执行步骤。
首次或未连接时请主动分步说明在哪里安装和连接 Notion、如何授权并验证读取。每次告诉我操作位置、完成标志、做完回复什么、遇阻怎么办。等我指定私人工作区并确认范围后再写入。已有教程就接着做；读不到文件、没有权限或无法验证时请直说。不要索取密钥。
```

| 章节 | 你将亲手做的事 |
| --- | --- |
| 01 连接与部署 | 验证助手能读写指定的 Notion 页面，在自己电脑上看到实时看板 |
| 02 认识看板 | 整理卡片、展开步骤、用一句话切换任务、安排今天的时间 |
| 03 实际推进与反馈 | 积累两项成果，点击统一结算，关页后回来查看今日回顾 |
| 04 独立使用 | 配置私人指令，把一个真实项目带到另一段对话里继续做 |

新用户只需在 Notion 私人区域准备一个 Nexus 父页。授权后助手建立或复用 Projects 和 Daily Plan 两个独立数据源，在 Projects → New to Nexus 下建立 Milestones。已有兼容库无需迁移。仅建空白页无法显示日程。配置自定义指令前，先让助手提供可直接复制的私人指令。

**先看看效果：** 安装 Git 和 Node.js 22+ 后，在新目录的上一级运行：

```sh
git clone https://github.com/yxywdb/nexus-command-center.git
cd nexus-command-center
npm run tutorial
```

已有同版本仓库就直接在仓库目录执行最后一行。打开 [本机教程预览](http://127.0.0.1:4185/)，从 **New to Nexus → 查看完整任务说明** 开始。四章均可展开。预览仅用虚构数据，不加载 `.env`、不连接 Notion、不记录完成。用 Ctrl+C 停止。要推进真实教程，请使用上面的启动语，按引导配置后用 `npm start` 打开正式看板。

**助手读不到 GitHub？** 把这份 README、[引导协议与私人指令](onboarding/GUIDE.md) 和 [16 项教程模板](onboarding/new-to-nexus.json) 一并提供给它。可先核对 [验收清单](onboarding/ACCEPTANCE.md)。链接本身不授予写入权限。已有用户无需迁移，开始教程前按下文核对四状态和时间戳字段。

## 1. Architecture

```text
ChatGPT / Dot -- authorized updates --> Personal Notion workspace
                                               |
                                      Local server-side adapter
                                               |
                                      Canonical data model
                                               |
                                  Independent theme + layout + UI
                                               |
                                          Local browser
```

- Notion is the source of truth; no separate project database is required. Conversation-first: the user focuses on AI-assisted work, GPT/Dot manages authorized project updates and focus switches, and Nexus is a low-distraction, read-only progress display.
- Data adapter, progress calculations, UI components, themes and layouts are independent. Changing from a dark cyber theme to a warm woodland/animal theme or replacing a layout must not alter data connections.
- The first web version will run on localhost. Remote deployment is optional and will require separate authentication and TLS.
- Nexus does not need an OpenAI API key to display Notion data. It does not independently ingest all ChatGPT conversations. Users can explicitly say “更新到看板” / “update the dashboard” to a connected assistant.

## 2. Connect ChatGPT and Dot to Notion (independent of the Nexus API token)

1. In ChatGPT Settings → Plugins (Apps in some interfaces), select Notion → Connect. If prompted, install the plugin first and choose the intended workspace. Restrict access to the intended pages where available.
2. Check the actions actually available. Search, sync or read-only access does not prove that the assistant can create and edit pages or databases. See [recovery steps](onboarding/GUIDE.md#recovery).
3. In Dot check Plugins (mobile: profile → Customize → Plugins) and the active account/workspace. Verify access in the conversation you will use. Never send a local integration secret to an assistant.
4. If following New to Nexus, continue with the guide. Otherwise use the **workspace bootstrap prompt** below once for the intended workspace. Reuse compatible structures; do not run two initializations.
5. Save the returned database links in a private place; configure the workspace URL in the assistant's custom instructions or ongoing project context if available. Do not publish your workspace links.

Official references: [Notion app setup in ChatGPT](https://help.openai.com/en/articles/12532955-notion-app-and-setup-in-chatgpt), [Getting started with your dot](https://help.openai.com/en/articles/20001530-getting-started-with-your-dot).

### Workspace bootstrap prompt (copy and send)

```text
请使用已连接的 Notion 工具，在我授权的私人工作区中创建或复用 Nexus 个人项目工作台。必须实际创建/修改并读回验证，不要只输出文本。先查找已有兼容数据库，避免重复；不得删除已有记录或改变共享权限。若缺少写权限，停止并说明。

建立以下结构，采用下面 README 的字段名称和类型（可把本 README 一起提供给你）：
A. 项目数据库 Projects：项目生命周期状态与推进责任状态分离；显示当前章节、章节进度条、当前关卡、Next Action、Waiting For。在原看板按状态分组，添加推进状态筛选器。
B. 每个项目的里程碑数据库 Milestones：放在项目详情页内，关联所属项目，按章节和顺序记录任务。每个任务是可点击的详情页，包含目标、步骤、依赖、验收标准和证据。建立按顺序排列的表格和按状态分组的任务看板。
C. 每日工作计划 Daily Plan：每天仅一条记录，在页面正文的日程区块按时间排列任务；保留手工备注、已过去的时间和历史记录。

只为当前已有明确目标的章节定义里程碑；未来章节标注待解锁，不能提前估算全局进度。初始阶段采用等权里程碑。当前章节完成数量和总数是可核实计数，进度条由公式计算；没有确定范围时留空。不要凭空创建我的项目、任务、进度、等待对象或截止时间。

创建后逐一核对属性、选项、关联、视图、公式和读写权限，返回各数据库链接、数据库 ID 与数据源 ID（能获取时），说明哪些部分未能完成。不要索要或在聊天中输出我的 API 密钥。不要把个人信息写入公开代码库。
```

### Canonical Notion schema (v0 draft; reflects the existing pilot workspace)

**Projects** (one row per stable project; use the Notion page ID as the stable identifier)

| Property | Type | Meaning |
|---|---|---|
| 项目名称 | Title | Project name |
| 状态 | Status | 待办需求 / 规划 / 进行中 / 已暂停 / 完成 / 已取消 |
| 推进状态 | Select | 等我行动 (blue) / 等待他人 (orange) / 双方并行 (purple) / 暂无需行动 (gray) / 待确认 (yellow) |
| 当前章节 | Rich text | Current chapter title |
| 当前关卡 | Rich text | Current milestone |
| 章节已完成 | Number | Count of completed milestones in current chapter |
| 章节里程碑总数 | Number | Count of defined milestones in current chapter |
| 章节进度条 | Formula | Derived current chapter progress, never written directly |
| 预估进度（0-100） | Number | Overall project estimate only if defensible; otherwise blank |
| 进度依据 | Rich text | Evidence and estimation basis |
| 已完成事项 | Rich text | Verified completed work |
| 当前卡点 | Rich text | Blockers |
| Waiting For | Rich text | External person/item, expected deliverable, follow-up if known |
| Next Action | Rich text | Concrete next executable action |
| 优先级 | Select | 高 / 中 / 低 |
| 日期 | Date | Project dates or deadline |
| 所有者 | Person | Project owner |
| 最近同步 | Date | Last verified sync |
| 信息来源 | Rich text | Source and date |
| 地点 | Place (optional) | Existing pilot property, not required by Nexus |

Progress formula (Notion Formula 2.0; current chapter, equal weights):

```
if(
  or(empty(prop("章节里程碑总数")), prop("章节里程碑总数") <= 0),
  "",
  lets(
    p, min(1, max(0, prop("章节已完成") / prop("章节里程碑总数"))),
    n, floor(10 * p),
    style(repeat("█", n), "green") +
    style(repeat("░", 10 - n), "gray") +
    " " + format(round(100 * p)) + "% · " +
    format(prop("章节已完成")) + "/" + format(prop("章节里程碑总数"))
  )
)
```

The pilot stores counts explicitly. Until automated relation-based aggregation exists, the assistant must recompute both counts from the milestone records after every relevant change. When all tasks are equal weight, one unfinished milestone contributes 100/N percentage points (display rounding may differ). Future chapter scope is excluded. A weighted model is a future extension, not an existing property.

**Milestones** (one database per project in the pilot; chapter is a select option)

| Property | Type |
|---|---|
| 任务 | Title |
| 所属项目 | Relation to Projects |
| 章节 | Select (add chapter options as needed) |
| 顺序 | Number |
| 状态 | Status: 未开始 / 当前任务 / 进行中 / 已完成 |
| 完成 | Checkbox |
| 下一步 | Rich text |
| Completed At | Date with time and timezone |
| Completed By | Rich text (optional confirmation source) |

For existing milestone sources, add `Completed At` (Date with time) and optional `Completed By` (rich text) without backfilling unknown historical dates. The default field map reads both; missing fields remain compatible. Use 状态 as the authoritative milestone state and keep 完成 consistent (checked exactly when 已完成). `当前任务` is the one explicitly selected focus per project; `进行中` preserves started but unfinished work that is not the current focus. Both are incomplete, so switching focus does not change completion counts, timestamps or achievement rewards. Older milestone databases with only three statuses still work; add `进行中` to the in-progress status group without removing or renaming existing options. Nexus remains read-only. Preserve completed chapters; select the current chapter before counting. Never assume every project has a milestone database. Task page body holds objective, checklist, dependencies, acceptance criteria, and evidence. The UI must discover or configure per-project milestone data sources rather than assume a single global ID.

**Daily Plan** (one row per local calendar date)

| Property | Type |
|---|---|
| 计划名称 | Title, YYYY-MM-DD 工作计划 |
| 日期 | Date |
| 今日重点 | Rich text |
| 最后更新 | Date |
| 安排依据 | Rich text |

In the page body maintain a clearly identified daily schedule table with 开始时间, 结束时间, 项目, 任务, 优先级, 预期产出. Existing handwritten notes and past time blocks must be preserved.

### Reusable assistant instructions (copy and send to ChatGPT and Dot)

Replace the placeholders privately. These instructions may be saved where supported; otherwise paste them into a conversation when needed.

```text
我的 Nexus 工作台：项目库 <YOUR_PROJECTS_URL>；日程库 <YOUR_DAILY_PLAN_URL>。当我说“更新到看板”时，把这次对话中与项目有关的已确认进展实际写入 Notion，并读回验证。先检索已有项目、别名、目标和相关章节，按稳定 Notion 页面 ID 匹配；不同会话不代表新项目。匹配不明确时先问我，不得盲目新增。新项目只有在我确认或有明确独立目标且授权创建时才建立。

只记录已确认的成果与真实卡点，区分讨论、建议和已完成工作。维护状态、推进状态、Waiting For、Next Action、优先级、信息来源和最近同步；不因缺少信息覆盖可靠历史。等待别人且我无可执行任务=等待他人；有并行任务=双方并行；我可推进且无外部等待=等我行动；证据不足=待确认。Next Action 必须具体，等待他人时记录需要谁提供什么，未知就标明未知。

若项目有章节和里程碑，先读取现有任务，只有满足验收条件才标记已完成；同步完成复选框；首次确认完成时同时写入 Completed At（有可靠实际完成时间则使用它，否则用本次确认时间，含时区）及可选 Completed By。历史已完成但时间未知保持空白，不用页面编辑时间或当前时间冒充历史完成时间；保持已有时间戳，重新打开任务时先保留原完成证据于任务记录并清空当前 Completed At/Completed By。新建里程碑数据库按 schema 包含这两个属性，旧库缺少时仅增列、不覆盖历史数据。重新计算当前章节已完成/总数，更新当前关卡和下一步。保留已完成章节，未来方向未明确时留待解锁。不要凭空估算总进度或为了提高百分比拆分已完成任务。

当我明确说“把当前任务切换到……”时，先读取目标项目及里程碑，按稳定 ID 确认唯一目标，核实章节和依赖。将原当前任务（未完成）改为进行中，保留已开展工作的证据和下一步；将目标未完成任务改为当前任务，保证每个项目只有一个当前任务。同步维护项目的当前章节、当前关卡、Next Action、推进状态、Waiting For 与章节计数；不把切换当成完成，不勾选完成或新增 Completed At，不删除历史。目标已完成、依赖未满足、跨章节切换含义不明或出现多个当前任务时先确认，写入失败则读回核实并报告不一致。不要仅凭浏览任务推断切换。新增或旧里程碑库需要兼容四状态：未开始、当前任务、进行中、已完成。

我要求安排今天时，结合可执行任务、截止时间、依赖和已有日历（如已授权），仅规划剩余时间，保留休息和缓冲。等待他人的项目只安排有依据的跟进。更新当天唯一的日程记录，不删除手工内容或已过时间块；不自动修改外部日历。

只访问指定私人工作台；不要公开私人内容或密钥。读回核实后回复更新了哪个项目、哪些字段和里程碑、当前章节进度、下一步，以及无法核实的内容。无法调用工具时明确报告失败，不要假称已更新。
```

Optional recurring assistant task: run the same matching and update rules on accessible recent context; never claim complete chat coverage. Reminders can use a separately authorized mail channel or supported notifications. Do not send sensitive details by default; obtain permission for recipients/channels. SMS is not assumed available.

## 3. Configure a private Notion API connection for Nexus

This is **separate** from ChatGPT/Dot's Notion connection. For the initial read-only dashboard, a Notion internal integration with read content access is sufficient. Write access will be optional later.

1. Open [Notion integrations](https://www.notion.so/my-integrations), create an internal integration in your own workspace, and securely copy its secret into a local environment file. Do not paste secrets into chat.
2. Open the project and daily-plan databases in Notion. In the page's connection menu, add the integration to the intended databases (and relevant child milestone databases if access is not inherited). Check least-privilege access. Granting ChatGPT access does not automatically grant this separate integration access.
3. Identify the **database ID** (container) and **data source ID** (table) separately. Modern API versions expose data sources via the database retrieval response. Use the data source ID for data source queries. Do not use a view ID.
4. Follow the [Notion API documentation](https://developers.notion.com/) for the pinned API version 2025-09-03 supported by the adapter. For example, retrieve the database with GET /v1/databases/{database_id}, then query the selected source using POST /v1/data_sources/{data_source_id}/query. The adapter must handle pagination, permission failures and rate limits.
5. Copy the example configuration to private local files. Do not prefix the token with a client-exposed variable prefix (e.g. NEXT_PUBLIC_ or VITE_). Only the local server may read it.

Local environment: copy `.env.example` to `.env`, set `NEXUS_MODE=notion`, and fill in the two source IDs and token. Restart the server after configuration.

```dotenv
NEXUS_MODE=notion
NEXUS_TIME_ZONE=Asia/Hong_Kong
NOTION_API_KEY=replace_locally
NOTION_PROJECTS_DATA_SOURCE_ID=your_projects_data_source_id
NOTION_DAILY_PLAN_DATA_SOURCE_ID=your_daily_plan_data_source_id
# Optional: NEXUS_FIELD_MAP_PATH=private/field-map.json
NEXUS_PORT=4173
```

Private field map: map normalized names to existing property names or IDs; users may customize names without touching UI code. Per-project milestone source IDs are optional mappings keyed by stable project page ID, or resolved by authorized discovery. Copy `config/field-map.example.json` to `private/field-map.json` if custom mapping is needed; default schema works without a mapping file. The optional milestoneSources object maps project page IDs to one data source ID or an array of IDs. The adapter discovers accessible inline child databases with milestone fields otherwise. Existing schema above is the default mapping. IDs in Notion are personal configuration, never committed.

Check connectivity before enabling live mode. In demo mode, use fictional data only; if live mode fails, show a clear error, not fabricated progress. The frontend must never receive the token.

## 4. Local deployment and development roadmap

### Run the demo locally

Requires Node.js 22 or newer and Git. No dependencies or build step.

```sh
git clone https://github.com/yxywdb/nexus-command-center.git
cd nexus-command-center
npm start
```

Open http://127.0.0.1:4173. To update an existing clone, run `git pull`. Run `npm test` for domain/provider unit tests. Use `NEXUS_PORT` to override port 4173. The server binds only to 127.0.0.1. The demo works without Notion credentials or internet access after cloning.

- Switch Cyber (dark) / Woodland (warm cream) themes and Grid / List layouts independently; preferences are saved in the browser.
- Desktop dashboard uses three independent panes: compact project cards/list on the left, selected project tracker in the middle, daily plan on the right. Below 1100px the daily plan becomes a right-edge tab; click to open a leftward overlay over the tracker, click again or Escape to close. The project/mission panes stack on phones. A bottom-right Today Completed tab opens upward on all pages. Twelve fictional projects test density; the number visible at once depends on viewport size and expanded details.
- Click any non-interactive area of a project card (or focus it and press Enter/Space) to select it. Buttons and links keep their own behavior. Click lifecycle, priority or responsibility tags to filter; filters intersect, click again to clear a category or use the clear button. Click the milestone count to open a small floating history panel above the count when space permits, otherwise below; it never changes card height. Click a node for evidence or next action. Full project and daily plan pages remain available.
- Priority-tinted cards use 16 fixed low-saturation color presets in a 4×4 palette, with per-project overrides and a reset to priority defaults stored only in browser localStorage. Existing free-form overrides are mapped to the nearest preset in RGB space. Status tags align on the right; project names and next actions can wrap without ellipsis. Cards show the unbolded chapter after the name. Click the current task line to see Next Action and click again to return; this changes only the display. Theme labels are 暗色 and 暖白. The same 16 color values are retained; card tint strength is 32% in Cyber and 40% in Woodland (previously 16%), with 60% tint in the border and a 4px solid tint stripe. Card-local text colors maintain legibility. Fonts in the left pane are larger.
- Drag the grip at the left of a project title onto another visible card to move it to that card's position (intervening visible cards shift). The grip also supports arrow keys and pointer input including touch. The local order is stored by stable project ID, independently for Demo and Notion, and persists through refresh, theme/layout changes and reloads. With filters active, only visible positions are reordered; hidden positions stay fixed. New projects append after remembered IDs. No changes to Notion. Clearing site storage resets these preferences.
- Live mode automatically reads Notion every 60 seconds while visible and on return to the tab; manual refresh is also available. The refresh button widens, shows a spinner and disables duplicate clicks while a request is active; manual refresh displays a brief floating result under the button (success, partial/attention, or error). Automatic requests display loading but no result toast. OS reduced-motion preferences are respected. Click 刷新数据 to bypass the snapshot and query project, task and daily rows. Unchanged page bodies (matching last_edited_time) are reused for up to 30 minutes, schema/discovery metadata for 10 minutes. First reads still fetch all bodies. Hold 1.5 s until the ring fills (keyboard: Shift+Enter) for a full refresh after structural changes or stale results. Release during the ring to cancel. Concurrent full reads share one request; a full read queues behind an ordinary one. The server otherwise caches successful snapshots for 15 seconds, paginates and throttles API requests, and retries rate limits. Read failures retain previous display with an error; no fake data fallback. Polling does not perform AI synchronization.
- Notion source links appear in live mode. The read-only adapter reads project fields, accessible child milestone databases and task text, and today's plan table using the configured timezone. If a chapter lacks tasks, explicit Notion counts may be displayed without inventing history or next-task gain. Inconsistent counts are flagged; unknown values are not fabricated. Daily plan requires the README table headings. No Notion writes.
- Code: `public/domain.js` (rules), `public/data/` (providers), `public/ui/` (renderer), `public/themes/` (styles), `public/layouts.css` (layout), `server.mjs` (local server). Snapshot contract: `projects[]` with canonical fields and `chapters[]` / `milestones[]`, and `dailyPlan` with metadata and `entries[]`. The HTTP provider reads the local /api/dashboard endpoint; server/notion.mjs handles Notion access and normalization.


| Stage | Goal |
|---|---|
| V0.0 | Local web scaffold, canonical data model, fictional fixtures (implemented) |
| V0.1 | Refine independent Cyber/Woodland themes and grid/list layouts (initial prototype implemented) |
| V0.2 | Private read-only Notion adapter implemented; live credentials and acceptance testing pending |
| V0.3 | Chapter maps, milestone details, progress gain and responsibility status |
| V0.4 | Daily plan, refresh/sync indicators and responsive layout |

### Task tracker and detail (V0.1.3)

In the tracker, click the underlined “另有 N 项行动步骤” or use Enter/Space to show all steps in one continuous list. Click “收起剩余行动步骤” below the last step to restore the preview. Blank steps, repeated lines, the task title and Next Action are excluded before counting. Three or fewer steps need no toggle. Try Atlas in demo mode. Refresh keeps the same task expanded; switching projects or tasks resets it. Only the expanded task path is kept in this tab’s session storage. If storage is unavailable, data refresh still preserves expansion until the page is reloaded.

The middle pane merges project Next Action with the current milestone, initially shows up to three distinct action steps, relevant waiting/blockers, and a link to a standalone task detail page. The project Next Action and milestone objectives remain independent data; full objectives stay on the task detail page. Chapters and milestone names remain normal work terminology; task details have Quest, Objectives, Requirements, Completion Criteria and Quest History sections. A gold exclamation mark indicates a current actionable milestone; an hourglass indicates a current task in an externally waiting project. Status is derived from the existing records, not changed by opening or viewing a task. Unspecified milestones remain unspecified. Task numbering uses recorded order or an existing M-number rather than a Notion UUID.

The Notion adapter preserves supported rich-text block types, headings, nested lists, checkboxes, text annotations and links. The reader builds DOM elements, never injects HTML, and permits only HTTP(S) links without credentials. Unsupported blocks are not reproduced; use the original Notion page for full fidelity. Section extraction understands existing Chinese headings and corresponding English labels; the expandable original text remains available. Step lists without recorded checkbox states are ordinary lists. No database migration or write access needed. The completion preview is hypothetical, only shown for a defined current milestone with known chapter weights/statuses; a next defined task is a preview, not automatic unlocking. No new points or XP system.

### Achievement feedback (V0.1.2, attention-friendly settlement)

- When a real completion is observed during an existing live session, Nexus optionally plays one original, short ascending victory flourish per refresh batch. Audio is synthesized locally, off by default, and requires a user gesture to unlock the browser audio context each page session. Returning to a tab or recovering offline history alone does not play a sound. Existing automatic refresh runs every 60 seconds while the tab is visible; hidden/closed pages do not receive immediate sounds, and browser throttling/Notion latency can delay detection.
- Automatic or manual reads accumulate verified reward events without showing any celebration animation. A subtle pending count appears beside 成就反馈. A trusted click on the visible Nexus page (outside reward controls, inputs and external links) settles all currently accumulated events in one non-blocking animated summary. Focus or visibility changes alone do not settle. If a read completes after a click, its new events wait for another click. Events arriving during an open summary remain pending for the next click after it closes. No duplicate sound on settlement. All task titles are included; long lists scroll and summaries with more than six tasks stay open until dismissed. Chapter progress is shown only when comparable; unrelated percentages are never summed.
- The first successful live snapshot still establishes a browser-local activation boundary. Subsequent timestamped completions after that boundary can be recovered when Nexus reopens. Untimestamped known task transitions still work while observed; offline undated changes cannot be reconstructed. Offline recovery is silent, with the same click-to-settle behavior. No historical flood, no fabricated progress. The delivery ledger `nexus-reward-settlement-v2` stores pending events and acknowledged keys together in localStorage, migrating prior seen receipts. Pending events persist through reloads and day changes. Repeated refresh and settlement deduplicate exact event keys. Storage failure retains only in-memory state and is reported in the reward settings. Receipts are browser-local; simultaneous tabs can race and cross-device settlement is not synchronized.
- The 成就反馈 menu retains the master switch, animation switch, language and optional sound. Disabling achievement feedback acknowledges/discards pending rewards and suppresses new ones (today's review is independent). Preview plays an explicitly fictional sample without settling or creating real events. OS reduced-motion preferences are respected. Nexus never writes reward state to Notion. Clearing site storage resets local baseline, delivery ledger and preferences.

The editable phrase bank is `public/rewards/phrases.js`: separate headline and supportive-note templates by milestone, multiple completions, chapter completion and unblocking. Recent selections are excluded when alternatives exist, and templates may use task/project/chapter/count. Headline language is selectable; supporting notes are currently Chinese. New generic phrases can be added in future source updates; no hidden instruction or automatic external fetching. Clear browser site storage to reset local preferences and remembered event IDs. `public/rewards/engine.js` detects progress changes; `public/rewards/ui.js` and CSS handle presentation and optional audio. The Today’s Journey page and completion drawer prioritize Notion completion timestamps and retain the local observation ledger for legacy undated transitions, independent of celebration preferences and grouping. See below.

### Today’s Journey (V0.0.9)

The third navigation page, 今日回顾, counts distinct projects with dated or observed milestone completions or explicit locally observed unblocking, completed milestones, completed chapters with stable task scope, and unblocked projects. It lists concrete task titles by project rather than summing unrelated percentages. Counters start at zero, project cards appear sequentially, and a supportive closing message fades in. Double-click the page or use the skip button to reveal the results immediately. Reduced-motion users see the final result directly; background redraws do not replay the sequence. The bottom-right drawer lists today's observed completions and links to task details.

Completed tasks with valid Notion timestamps (including timezone) are selected by the configured calendar day, even after restart. Current done status is required, future dates are excluded, and actual timestamps take precedence over locally observed timestamps. Untimestamped legacy tasks, chapter completion with unchanged scope, and external dependency removal still use local observations; offline chapter/unblocking history cannot be inferred reliably without an event log. No invented history or offline percentage gains. Demo remains fictional; the browser ledger retains only the current day. A reopened task clears its active completion timestamp after preserving history in Notion. The client cannot write Notion.

### V0.1.0 migration checklist

1. Add the two milestone fields above to existing accessible milestone sources; never create duplicates or stamp historical completed rows without evidence. Update custom maps only if names differ.
2. Give ChatGPT/Dot the revised reusable assistant instructions. The actual timestamp must represent a reliably known completion time or the confirmation time, not an arbitrary page edit.
3. Pull and restart Nexus; first successful live read establishes the local replay baseline. For a test, confirm a real new milestone after that baseline while Nexus is closed, then reopen. Verify the completion drawer, daily review and pending reward count. Click the page to settle once; repeat refresh/reopen to verify deduplication. No fake project completions required.
4. V0.1.2 adopts deferred, combined settlement instead of unsolicited visual celebrations. Evolving chapter scope/denominator versus adding subsequent chapters remains open. No progress formula change.

### User feedback (V0.1.6)

The small **REQUEST | 建议** entry sits beside the footer version. It opens a themed panel upward, with three categories (feature request, suggestion, bug), required message (up to 2000 characters) and optional contact (up to 200 characters). Escape, close button or clicking outside dismisses it without losing text. Feedback interactions do not settle pending achievement rewards. The form works in demo and live dashboards; no additional packages or Notion write access.

Email delivery uses [Formspree](https://formspree.io/) over HTTPS, only when a user explicitly submits. To activate delivery, the maintainer creates a form in their own Formspree account, selects and verifies the intended notification mailbox, then sets `feedbackFormId` in [public/feedback-config.js](public/feedback-config.js) to the public form ID from `https://formspree.io/f/<FORM_ID>`. This identifier is intended to be public, not an SMTP password or secret; once the configured file is distributed, ordinary users need not configure email. The distributed configuration now contains the maintainer's public form ID; users do not need to enter an ID. With an empty or invalid ID the form is preview-only and sending is disabled. Never put an email password or private API key in the repository. Enable notification emails, test a real submission from the localhost dashboard and confirm delivery in the mailbox before claiming the service is operational. No Discord/Telegram bot is necessary. Check the service's plan limits and anti-spam settings; public form IDs can be abused, local cooldown and honeypot are not complete protection. Domain restrictions or CAPTCHA requirements may affect localhost submissions; if needed, choose a supported anti-spam configuration and test it before distributing. See [Formspree form setup](https://help.formspree.io/articles/building-your-form/building-an-html-form/).

The form sends only the selected category, entered message, optional contact, fixed subject and version (plus an empty spam-trap field). No project contents, Notion identifiers, account data, telemetry or credentials are attached. Formspree may retain submissions and process network metadata; its [privacy policy](https://formspree.io/legal/privacy-policy/) applies. Nexus does not persist feedback drafts or submission history; the current draft is kept in memory while the page is open, including on failure. Acknowledgement is shown only after a positive service response; acceptance by the service does not guarantee final inbox delivery. Network errors, timeouts, provider rejection and rate limits preserve input. No automatic retries. The only new network destination permitted by CSP is https://formspree.io; the local server remains GET/HEAD-only and project data remains read-only. To disable delivery remove the public form ID. No actual email delivery has been verified until a maintainer activates a form and tests it.

## 5. Security and documentation contract

Public repository: generic source code, schema, templates, documentation and fictional test data only. Never commit API secrets, private Notion IDs/links, real snapshots, private conversations or unpublished project details. Ignore local config, logs and caches; keep credentials server-side. Default bind address is loopback. Remote access needs authenticated HTTPS and a deliberate security review. A public repository does not make your Notion workspace public.

**Every change to setup, schema, property names/types, formulas, mappings, provider configuration, API version, assistant prompts, sync behavior, startup/deployment commands, UI options, or security assumptions must update README.md in the same change.** Keep examples and instructions aligned with the actual implementation; label planned capabilities and untested integrations. Update the changelog and tests as appropriate. Do not silently break existing Notion workspaces; document migrations. Third-party materials remain subject to their respective terms.

## 6. License

Copyright (c) 2026 yxywdb.

Nexus Command Center is free software licensed under the [GNU General Public License, version 3 only (GPL-3.0-only)](LICENSE). You may redistribute and/or modify it under the terms of version 3 of the GNU General Public License as published by the Free Software Foundation. Distribution of covered modified versions must comply with GPLv3, including applicable corresponding-source obligations. Commercial use and private modification are permitted. The software is distributed without warranty, as described in the license. Private Notion workspace contents, credentials and third-party service rights are not granted by this software license.

Earlier copies already released under the [MIT License at commit 611e9bb](https://github.com/yxywdb/nexus-command-center/blob/611e9bbf61396847d61bd30144d873c64ed8197e/LICENSE) retain their previously granted permissions. This change does not revoke those permissions or offer new contributions under MIT.

Nexus prioritizes free, local-first personal use. This project goal is not an additional restriction on GPLv3.

### Changelog

- V0.1.6: compact themed footer feedback panel, categories, optional contact and opt-in HTTPS Formspree submission. Maintainer's public form ID is configured; actual inbox delivery remains to be verified. No dependencies or Notion schema changes.

- Licensing: changed the current distribution to GPL-3.0-only. Previously granted MIT permissions remain intact. No runtime, schema, or dependency changes.

- Licensing: added the MIT License and package metadata. No runtime, schema, or dependency changes.

- V0.1.5: guided connection and response prompts, dual-source setup, copy-first instructions, task/Next Action toggle, chapter labels, shorter theme names, responsive plan drawer and incremental/hold-to-refresh. No credential or schema changes. Existing Notion tutorial pages are not rewritten automatically; use the current guide and reconcile exercise text only with authorization, preserving history and task IDs.

- V0.1.4: New to Nexus guided setup, four chapters of exercises, reusable private instructions and a local read-only preview (`npm run tutorial`, port 4185). No new dependencies, write API or schema migration. See the [acceptance checklist](onboarding/ACCEPTANCE.md) for the boundary between local tests and live onboarding.

- V0.1.3: expand remaining tracker objectives inline with a keyboard-accessible text button. No Notion changes or migration required.

- V0.1.2: original synthesized victory sound on observed completion (opt-in); persist pending achievements until a trusted page click, settle the full accumulated batch once, silently recover offline completions, retain independent daily review and reduced-motion settings. No Notion schema or permissions change. Browser/audio acceptance pending.

- V0.1.1: recognize the optional `进行中` milestone status in Notion, task icons, progress previews, and completion detection. GPT/Dot explicit focus-switch instructions documented; Nexus remains read-only. Switching focus is not completion. No changes to card chapter labels, step expansion, chapter weighting, or celebration grouping.

- V0.1.0: optional Notion completion timestamps, timestamp-based daily review, persistent offline completion replay and integrated task tracker. Backward compatible with untimestamped tasks; existing reward grouping and progress formula unchanged. Live browser acceptance pending.

- V0.0.9: responsive daily-plan side drawer, bottom-right completed-task drawer, locally observed daily journey ledger and animated review page with skip/reduced-motion support. Existing celebration grouping unchanged. Browser and live-data acceptance pending.

- V0.0.8: stronger color differentiation in both themes, preserved preset selections and solid color stripe even on selected cards, regular-weight card Next Action. User confirmed V0.0.7 tag alignment and color switching; new styling pending visual acceptance.

- V0.0.7: right-aligned card status tags, wrapping project titles and next actions, fixed 16-color palette with migration of legacy colors. Card dragging, right-aligned tags and color switching confirmed by user; further visual refinements in V0.0.8.

- V0.0.6: readable structured Notion task content, work-focused standalone quest detail and current-task tracker, status icons, real milestone numbering, conditional completion progress and next-task preview. Existing themes and data schema retained. Browser and live-data acceptance pending.

- V0.0.5: persistent local card ordering via pointer drag grip and keyboard, filtered-slot preservation, explicit refresh loading/animated result states, and manual cache bypass. Notion schema unchanged. Browser end-to-end acceptance pending.

- V0.0.4: optional local celebration overlay, animated verified milestone gain, synthesized opt-in chime, chapter and unblocking feedback, diverse editable phrase bank with recent-choice avoidance, explicit preview and settings. No Notion schema changes.

- V0.0.3: larger overview typography, anchored milestone history popover, muted priority colors and local overrides, read-only Notion provider, .env configuration, automatic refresh and schema mapping. Live authorized end-to-end testing pending.

- V0.0.2: Three-pane desktop dashboard, compact grid/list, 12 synthetic projects, card-wide selection, clickable status/priority/action filters, expandable milestone history, polling hooks for future live provider. No real Notion data yet.

- 2026-12-12: V0.0.1 local demo with independent themes/layouts, project search/filter, chapter progress, expandable details and daily plan; live Notion data remains pending.

- 2026-12-12: Establish local-first architecture, pilot schema, workspace bootstrap and update prompts, proposed private configuration, and README maintenance policy. Runtime and live adapter pending.
