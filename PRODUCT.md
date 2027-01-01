# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **核心读者**：中文开发者、全栈工程师、Docker / Homelab / VPS 自建玩家，以及关注云服务实测、系统运维与实用软件工具的技术用户。
- **典型使用场景**：通过搜索引擎、RSS 或站内浏览进入技术教程与踩坑笔记；查阅真实自用 VPS 线路反馈；按设备平台下载文章配套软件资源；通过支付宝解锁并长期复访付费文章或付费资源；在段落旁留言讨论或在留言墙互动、订阅邮件更新。

## Product Purpose

青柠夜栈（`reidliao.dev`）是站长 0xDarkLime（Reid Liao）搭建并持续维护的硬核中文个人技术博客与自建服务阵地。站点以深度技术写作和真实折腾记录为核心，辅以自用机房实测、结构化软件与付费资源交付，帮助读者解决实际建站、运维与工具选型问题，并掌控属于自己的服务。

## Positioning

- **基于开源、深度定制、持续维护的个人自建博客**，强调第一人称真实使用与长期维护经验，而非泛泛转载或营销型聚合站。
- 将中文长文阅读、段落级评论、Sanity 数据驱动的多平台软件下载块（夸克网盘免提取码 + 校验和）以及账号绑定可跨设备复用的付费解锁体系收敛在同一 Next.js 应用内。

## Operating Context

- **日常读写链路**：站长在 `/studio`（Sanity Studio）撰写与维护文章、机房项目、公告和下载/付费配置，经 Webhook 触发 `/api/revalidate` 刷新 ISR 缓存；站长在 `/admin/*` 管理站点后台（基于 Clerk `siteOwner` 权限）。
- **部署与运行约束**：运行在 2GB 内存 VPS 的 Docker 容器中，严格遵循「本机构建 `linux/amd64` 镜像 → 导出上传 → 服务器纯运行模式更新」流程，绝不在服务器执行构建；Sanity 图片通过同源 `/api/img?u=...` 代理并落盘缓存（`reidliao-img-cache` 卷）。
- **多端阅读**：同时服务 1440px 桌面端（双栏/带侧边 TOC）与 390px 移动端（单栏阅读、折叠导航与移动目录）。

## Capabilities and Constraints

- **核心路由与功能**：
  - `/` 首页与 `/blog` 博客列表（支持 Sanity 动态分类筛选、关键词搜索、排序与分页查询参数、隐藏公开测试帖）
  - `/blog/[slug]` 文章详情（封面、正文、阅读进度、桌面/移动 TOC、PrismLight 按需代码高亮与复制、文章内多平台下载块、`buy-*` 支付宝付费解锁块、表情反应、段落留言 `Commentable`、相关文章、文末公众号卡片）
  - `/vps` 机房页（突出「本站在用」、保留联盟链接与直白透明的佣金披露）
  - `/guestbook` 留言墙（Clerk 登录、Markdown 提示、Neon 存储）
  - `/about` 关于页（保留全部 `#` 锚点、折叠面板与微信公众号 `Reidliao.dev` 展示）
  - `/resources`、`/submit`、`/links`、`/donate`、`/deals`、`/newsletters/[id]`、`/confirm/[token]`、`/feed.xml` RSS 与 Resend 邮件订阅、404 / error 页
- **内容与安全硬约束**：
  - 文章主图必填（Sanity 手传），**禁止**恢复自动生成封面、`GeneratedCover` 或 `/api/og/post`。
  - 付费块（`buy-*`）在未登录或未解锁状态下**严禁**暴露真实下载链接或付费正文，须完整支持未登录、已登录未购、支付中、已解锁 4 种状态及换设备登录复用。
  - 下载块保留 Sanity 数据驱动、客户端平台自动预选、切换同步更新 URL / 元信息 / SHA-256 与复制反馈、锚点与免责声明。
  - 代码高亮新增语言时必须同步维护 `PortableTextCodeBlock` 注册表与 Sanity `languageAlternatives`。
  - 浏览量与访客地理统计保持 Upstash Redis fire-and-forget，不阻塞响应；**禁止**引入外部统计 / 分析 SaaS。
  - **禁止**擅自新增 Footer 社交图标行、移动端悬浮反应条。
  - 业务形态与基础设施：前后端收敛于 Next.js App Router + React + Tailwind CSS + Drizzle/Neon + Sanity + Clerk + Resend + Upstash Redis + 支付宝 SDK，不拆独立项目。

## Brand Commitments

- **站点名称**：青柠夜栈（`reidliao.dev` / Dark Lime Stack）
- **作者身份四词（已定稿）**：`<开发者/>`、架构师、软件迷、自建者
- **文案与品牌口径**：冷静、具体、第一人称维护者视角；坚持「自建者 / 开源深度定制 / 持续维护」，不写 fork 对比或贬低其他方案的话术，不写夸张营销词。
- **视觉绑定约束（细节见 `DESIGN.md`）**：必须同步维护浅色与深色双主题；固定 `zinc` 中性灰基底（深色 `#000212` / `zinc-900`）+ 墨绿强调色（浅色 `#047857`、深色 `#34D399`）与克制青柠绿点缀；英文使用 Manrope（latin 子集），中文使用明确的系统字体回退栈且不加载巨型 CJK webfont。
- **公众号展示位置**：微信公众号 `Reidliao.dev` 仅约定在关于页与文章文末展示，不全站堆砌。

## Evidence on Hand

- 线上站点：`https://reidliao.dev`
- 设计规范基线：`DESIGN.md`
- 业务与历史上下文：`docs/NEXTJS_BUSINESS_CONTEXT.md`
- 站内真实组件与数据模型：`app/(main)/`、`components/`、`sanity/schemas/`、`db/`、`public/`（含真实网格背景 `/grid.svg`、`/grid-black.svg`、头像与二维码资源）
- 不得编造虚假用户评价、虚构价格对比表或无真实依据的统计数字。

## Product Principles

1. **阅读与信息层级优先**：任何改版都以中文技术长文的可读性、清晰信息结构和真实内容直达为首要目标，拒绝营销落地页式浮夸装饰。
2. **双主题与多端同等对待**：浅色与深色模式、1440px 桌面端与 390px 移动端必须同步验收对比度、无横向溢出且无悬浮控件遮挡正文。
3. **小步渐进、功能零回退**：按单页或单组件推进改版，严格保护 Sanity、Clerk、Neon、Resend、夸克网盘下载块、支付宝付费解锁和锚点等既有业务链路。
4. **克制与诚实表达**：状态徽章、联盟披露、付费说明和免责声明都直白透明，不靠视觉噪音或促销话术吸引点击。

## Accessibility & Inclusion

- 浅色与深色模式下的正文、次要文字、文章左侧目录未激活项（对比度 >= 4.5:1）、按钮与边框均需满足 WCAG AA 可读性底线。
- 全局保留清晰可见的键盘 `:focus-visible` 焦点环（不强制覆盖控件原有圆角）、跳转正文 `SkipLink`、图标按钮 `aria-label` 与纯装饰图标 `aria-hidden="true"`。
- 严格遵守 `prefers-reduced-motion: reduce` 与 `MotionProvider` 的 `reducedMotion="user"` 设置。
- 状态信号（如「运行中」「本站在用」「付费资源」）始终配合明确文字，不只靠颜色或动画传达。
