---
name: 青柠夜栈 (reidliao.dev)
description: 面向中文开发者与自建玩家的个人技术博客设计系统——夜间工程蓝图、zinc 双主题与墨绿信号强调色
colors:
  emerald-ink: "#047857"
  emerald-ink-hover: "#065f46"
  lime-glow: "#34d399"
  lime-glow-hover: "#6ee7b7"
  emerald-tint: "#ecfdf5"
  paper-canvas: "#fafafa"
  midnight-canvas: "#000212"
  zinc-surface-light: "#ffffff"
  zinc-subtle-light: "#f4f4f5"
  zinc-panel-dark: "#18181b"
  zinc-surface-dark: "#27272a"
  zinc-ink-light: "#18181b"
  zinc-ink-dark: "#f4f4f5"
  zinc-muted-light: "#52525b"
  zinc-muted-dark: "#a1a1aa"
  zinc-subtle-text-light: "#71717a"
  zinc-border-light: "#e4e4e7"
  zinc-border-dark: "#3f3f46"
  offer-amber-light: "#c2410c"
  offer-amber-dark: "#fdba74"
typography:
  display:
    fontFamily: "Manrope, \"PingFang SC\", \"HarmonyOS Sans SC\", \"Microsoft YaHei\", \"Noto Sans SC\", sans-serif"
    fontSize: "3rem"
    fontWeight: 700
    lineHeight: 1.167
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Manrope, \"PingFang SC\", \"HarmonyOS Sans SC\", \"Microsoft YaHei\", \"Noto Sans SC\", sans-serif"
    fontSize: "2rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Manrope, \"PingFang SC\", \"HarmonyOS Sans SC\", \"Microsoft YaHei\", \"Noto Sans SC\", sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.6
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Manrope, \"PingFang SC\", \"HarmonyOS Sans SC\", \"Microsoft YaHei\", \"Noto Sans SC\", sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.75
  ui-body:
    fontFamily: "Manrope, \"PingFang SC\", \"HarmonyOS Sans SC\", \"Microsoft YaHei\", \"Noto Sans SC\", sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.714
  label:
    fontFamily: "Manrope, \"PingFang SC\", \"HarmonyOS Sans SC\", \"Microsoft YaHei\", \"Noto Sans SC\", sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.846
  mono-meta:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\", monospace"
    fontSize: "0.6875rem"
    fontWeight: 500
    lineHeight: 1.45
rounded:
  sm: "6px"
  md: "8px"
  lg: "12px"
  xl: "16px"
  2xl: "24px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "20px"
  xl: "24px"
  2xl: "32px"
  section: "64px"
  section-desktop: "96px"
components:
  button-primary:
    backgroundColor: "{colors.zinc-surface-dark}"
    textColor: "{colors.zinc-subtle-light}"
    typography: "{typography.ui-body}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    height: "40px"
  button-primary-dark:
    backgroundColor: "{colors.zinc-border-light}"
    textColor: "{colors.zinc-ink-light}"
    typography: "{typography.ui-body}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    height: "40px"
  button-accent:
    backgroundColor: "{colors.emerald-ink}"
    textColor: "{colors.zinc-surface-light}"
    typography: "{typography.ui-body}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    height: "40px"
  button-accent-dark:
    backgroundColor: "{colors.lime-glow}"
    textColor: "{colors.zinc-ink-light}"
    typography: "{typography.ui-body}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    height: "40px"
  button-secondary:
    backgroundColor: "{colors.zinc-subtle-light}"
    textColor: "{colors.zinc-surface-dark}"
    typography: "{typography.ui-body}"
    rounded: "{rounded.full}"
    padding: "8px 12px"
  button-secondary-dark:
    backgroundColor: "{colors.zinc-surface-dark}"
    textColor: "{colors.zinc-subtle-light}"
    typography: "{typography.ui-body}"
    rounded: "{rounded.full}"
    padding: "8px 12px"
  card-surface:
    backgroundColor: "{colors.zinc-surface-light}"
    textColor: "{colors.zinc-ink-light}"
    rounded: "{rounded.lg}"
    padding: "20px"
  card-surface-dark:
    backgroundColor: "{colors.zinc-panel-dark}"
    textColor: "{colors.zinc-ink-dark}"
    rounded: "{rounded.lg}"
    padding: "20px"
  badge-status:
    backgroundColor: "{colors.emerald-tint}"
    textColor: "{colors.emerald-ink}"
    typography: "{typography.mono-meta}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
  input-field:
    backgroundColor: "{colors.zinc-surface-light}"
    textColor: "{colors.zinc-ink-light}"
    typography: "{typography.ui-body}"
    rounded: "{rounded.lg}"
    padding: "8px 16px"
    height: "44px"
  input-field-dark:
    backgroundColor: "{colors.zinc-panel-dark}"
    textColor: "{colors.zinc-ink-dark}"
    typography: "{typography.ui-body}"
    rounded: "{rounded.lg}"
    padding: "8px 16px"
    height: "44px"
  nav-pill:
    backgroundColor: "{colors.zinc-surface-light}"
    textColor: "{colors.zinc-surface-dark}"
    typography: "{typography.ui-body}"
    rounded: "{rounded.full}"
    padding: "0px 12px"
---

# Design System: 青柠夜栈 (reidliao.dev)

> 本文档是本站 UI 任务的视觉基线，保留原有设计规范并补全机器可读 Token 与组件契约。新增或修改 UI 前先阅读本文，并优先复用现有组件和 Tailwind 类名；如果主人最新要求与本文冲突，以最新要求为准。

## Overview

**Creative North Star: "夜间工程蓝图（The Midnight Blueprint）"**

青柠夜栈（`reidliao.dev`）是一个面向中文开发者、系统运维与自建玩家的硬核个人技术博客。界面语言取法于夜间亮灯的工程图纸与维护者工作台：以克制的 `zinc` 中性灰铺陈大面积阅读画布，用极低对比度的细网格（`/grid-black.svg` 与 `/grid.svg`）营造结构秩序，再将墨绿（浅色 `#047857`）与青柠微光（深色 `#34D399`）精准收敛为交互焦点、激活态与运行状态信号。

与营销落地页或泛滥的紫蓝渐变模板相反，本站坚持内容优先、信息密度恰当、双主题同步高可读。界面层次主要依赖平面色阶分层与 1px 细环边（`ring-1` / `border`），只在顶部导航胶囊、Tooltip 与弹层中使用轻阴影和毛玻璃，确保读者在 1440px 桌面端与 390px 移动端都能零干扰地专注长文阅读、代码查阅与资源获取。

**Key Characteristics:**
- **双主题同步基线**：完整支持浅色纸面（`#fafafa`）与深空夜幕（`#000212` / `zinc-900`）双主题，所有文字、目录、边框与控件对比度须双主题同时达标。
- **墨绿信号系统**：浅色锁定 `#047857`（`emerald-700`）、深色锁定 `#34D399`（`emerald-400`），辅以克制青柠绿点缀；禁止把它当作模板味替换为其他品牌色。
- **中文长文与工程细节优先**：`Manrope`（仅 latin 子集）搭配明确中文系统字体回退栈，不挂巨型 CJK webfont；用等宽编号、状态点与细分割线建立克制的技术感。
- **平面色阶分层 + 轻环边**：依靠明度差与 1px 细边框区隔面板，拒绝大面积渐变色块、过度发光与促销感堆砌。

## Colors

本站色彩体系以 `zinc` 中性灰作为主阅读画布，并以墨绿 / 青柠微光作为唯一核心交互强调色，支持 `html.light` / `html.dark`（`dark` class）双主题无缝切换。不要引入另一套品牌色来做主要界面。

### Primary

- **墨绿（Emerald Ink）**（`#047857` / `emerald-700`，悬停 `#065f46` / `emerald-800`）：浅色主题核心强调色，用于导航激活、文本链接 hover、选中文本背景、状态点、焦点环与主下载/提交 CTA（如 `Button variant="download"`）；选中态使用 `bg-emerald-700 text-white`。
- **青柠微光（Lime Glow）**（`#34d399` / `emerald-400`，悬停 `#6ee7b7` / `emerald-300`）：深色主题核心强调色，承担与浅色墨绿对等的交互与状态信号；选中态使用 `dark:bg-emerald-400 dark:text-zinc-950`，低强度底色使用 `dark:bg-emerald-400/10`。
- **浅绿底（Emerald Tint）**（`#ecfdf5` / `emerald-50` 或 `emerald-700/10`）：浅色模式下的状态徽章、轻量提示底色与桌面导航 spotlight 径向微光。

### Secondary

- **限时琥珀（Offer Amber）**（浅色 `#c2410c` / `orange-700` 配 `bg-orange-500/10`，深色 `#fdba74` / `orange-300` 配 `dark:bg-orange-400/10`）：仅限 `Badge variant="offer"` 用于标注少量「优惠 / 限时」信息，严禁扩展为整页强调色或促销大色块。

### Neutral

- **浅灰纸面（Paper Canvas）**（`#fafafa` / `zinc-50`）：浅色页面全局背景，全局变量 `--bg-color` 使用 `var(--color-zinc-50)`；主容器外框使用 `bg-zinc-50/90 ring-1 ring-zinc-100`。
- **深空夜幕（Midnight Canvas）**（`#000212` / `--color-primary-900`）：深色页面全局底层背景，全局变量 `--bg-color` 使用 `var(--color-primary-900)`。
- **中性面板表面**：浅色控件与卡片常用 `bg-white`（`#ffffff`）/ `bg-zinc-100`（`#f4f4f5`）；深色主容器与控件常用 `dark:bg-zinc-900/80`、`dark:bg-zinc-900`（`#18181b`）与 `dark:bg-zinc-800`（`#27272a`）。
- **正文与层级文字**：
  - 主内容文字：浅色常用 `text-zinc-800` / `text-zinc-900`（`#18181b`），深色使用 `dark:text-zinc-100`（`#f4f4f5`）/ `dark:text-zinc-200`。
  - 正文与次要信息：浅色常用 `text-zinc-600`（`#52525b`），深色使用 `dark:text-zinc-400`（`#a1a1aa`）。
  - 更弱辅助信息：浅色底线从 `text-zinc-500`（`#71717a`）起步，深色使用 `dark:text-zinc-400`，不能再叠加低透明度（如 `opacity-50`）造成难读。
- **边框与分隔线**：浅色常用 `border-zinc-100`、`border-zinc-200`（`#e4e4e7`）；深色常用 `dark:border-zinc-800`、`dark:border-zinc-700`（`#3f3f46`）、`dark:border-zinc-700/40` 或 `dark:border-white/10`。

### 主题背景

主布局（`app/(main)/layout.tsx`）使用真实资源 `/grid-black.svg`（浅色）和 `/grid.svg`（深色），通过 `bg-top bg-repeat` 铺设；顶部另有低强度径向微光层（`radial-gradient(103.72% 46.58% at 50% 0%, ...)`）。修改背景时保持低对比度和内容优先。

### Named Rules

**The Signal-Not-Flood Rule.** 墨绿（`#047857`）与青柠微光（`#34D399`）是交互、焦点和状态信号，只能用于小面积强调、状态徽章与关键主操作，绝不用来铺满大面积背景或制造促销感。

**The Dual-Theme Parity Rule.** 每次新增或修改界面，浅色（`#fafafa` + `#047857`）与深色（`#000212` / `zinc-900` + `#34D399`）必须同步设计与验收；正文字体、左侧目录未激活项（对比度 >= 4.5:1）、按钮与边框在任一主题下都不得出现发灰、发糊或失去层级。

## Typography

**Display & Body Fonts:** `Manrope`（仅加载 latin 子集，由 `lib/font.ts` 提供 `--font-sans`），其后必须声明明确的中文字体系统回退栈：`"PingFang SC", "HarmonyOS Sans SC", "Microsoft YaHei", "Noto Sans SC", sans-serif`（`tailwind.config.cjs` 后续改版时需显式补齐该回退栈）。**Mono Font:** 系统等宽字体栈（`ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`），用于路径、版本号、SHA-256 校验和、代码块与两位编号。

中文坚持走系统字体以保证极速首屏与清晰渲染，绝不挂巨型 CJK webfont；中英文混排时保持自然空隙与正常字重，不要让整段中文变成等宽字体。标题优先短而明确，避免同时使用过多字号、粗细或装饰线。

### Hierarchy

Tailwind 的字号在 `tailwind.config.cjs` 中有项目级定义：

| 场景 | 角色与实际尺寸 | Tailwind 类名与常用字重 / 行高 |
| --- | --- | --- |
| 页面 H1（桌面） | Display（48px / 56px，tracking `-0.025em`） | `sm:text-5xl font-bold tracking-tight` |
| 页面 H1（移动） | Headline（32px / 40px，tracking `-0.025em`） | `text-4xl font-bold tracking-tight` |
| 页面副标题 | Subtitle（18px / 28px） | `text-lg font-medium tracking-tight` |
| 正文内容标题 | Prose `h1`/`h2`/`h3`/`h4`（基准 `24px`/`20px`/`16px`/`14px`） | `font-semibold`；正文 H1 在渲染层映射为 H2，改版时拉开 H2/H3 视觉区分 |
| 正文 | Body（16px / 28px） | `text-base` 普通字重，长文使用 `leading-relaxed` |
| UI 正文 / 卡片描述 | UI Body（14px / 24px） | `text-sm font-medium` 或普通字重 |
| 辅助信息 | Label（13px / 24px） | `text-xs font-medium`，必要时 `leading-relaxed` |
| 更细的技术标注 | Mono Meta（11px / 10px） | `text-[11px]` / `text-[10px]`，只用于徽章、代码元信息、时间轴等，不承载重要说明 |

### Named Rules

**The System-CJK Rule.** 英文用 `Manrope`（latin only），中文始终由 `PingFang SC` → `HarmonyOS Sans SC` → `Microsoft YaHei` → `Noto Sans SC` → `sans-serif` 系统回退栈承担，绝不引入 CJK webfont，也绝不将中文段落设为等宽字体。

## Layout

全站采用居中轨道式单主栏结构，由 `components/ui/Container.tsx` 统一约束：
- **外层轨道（`Container.Outer`）**：桌面端 `sm:px-8`，内部 `mx-auto max-w-7xl lg:px-8`，配合 `app/(main)/layout.tsx` 中贯通全高的 `bg-zinc-50/90 ring-1 ring-zinc-100 dark:bg-zinc-900/80 dark:ring-zinc-400/20` 内容底板。
- **内层内容（`Container.Inner`）**：`px-4 sm:px-8 lg:px-12`，内容宽度 `max-w-2xl lg:max-w-5xl`；正文阅读宽度以单栏舒适行长为基准，文章详情页桌面端可配合左侧目录（TOC）。
- **页头节奏（`components/ui/PageHeader.tsx`）**：顶距 `mt-16 sm:mt-24`（64px / 96px），页头限宽 `max-w-2xl`，可选左上角等宽路径标注（`pagePath`），描述与正文之间保持 `my-6`（24px）呼吸感。
- **响应式断点**：沿用 Tailwind 标准断点（`sm: 640px`、`md: 768px`、`lg: 1024px`、`xl: 1280px`）。验收基准固定为 **1440px 桌面端**与 **390px 移动端**，均不得出现横向滚动条，且悬浮联系按钮（`FloatingContact`）与返回顶部按钮（`BackToTop`）不得遮挡正文文字。

### 技术味主题元素

- 蓝图感来自现有低对比度细网格，而不是大面积插画或渐变。可在 Hero 附近强化网格层次，但只使用细线、留白和少量标记。
- 状态感可使用 `h-1.5 w-1.5` 或 `h-2 w-2` 的墨绿点、`animate-pulse` 和简短的等宽状态文字，例如机房页的「运行中」。状态点旁必须有文字，不用动画单独传达在线状态。
- 分组、时间轴、代码元信息可以使用 `font-mono text-xs`、两位编号和细分割线，例如机房页的 `01 — VPS / 服务器`。
- 十字标记、坐标线等蓝图装饰只能少量使用，并集中在 Hero 或区块标题周围；不能干扰正文、点击区域或移动端阅读。
- 所有装饰都要在浅色和深色主题中保持低对比度，并服从减少动效设置。

## Elevation & Depth

本站层次策略为 **平面色阶分层 + 1px 细环边（Flat Tonal Layering + Hairline Rings）**，常规卡片、输入框和区块不堆叠重阴影，仅在浮层元素上使用柔和环境影与毛玻璃，营造轻盈的工程仪表面板感。

**Shadow Vocabulary:**
- **主内容容器轨道**：无投影，使用 `ring-1 ring-zinc-100` / `dark:ring-zinc-400/20` 贴合网格背景。
- **桌面导航胶囊与移动端菜单触发器**：`0 10px 15px -3px rgba(39, 39, 42, 0.05), 0 4px 6px -4px rgba(39, 39, 42, 0.05)`（`shadow-lg shadow-zinc-800/5`）配 `ring-1` 与 `backdrop-blur-md`。
- **Tooltip 浮层**：同 `shadow-lg shadow-zinc-800/5` 配 `ring-1` 与 `backdrop-blur`，浅色使用 `from-zinc-50/50 to-white/95`，深色使用 `dark:from-zinc-900/50 dark:to-zinc-800/95`（渐变仅限于此类小型浮层，不能扩展为页面主视觉）。
- **机房卡片 Spotlight 内微光**：浅色 `inset 0 0 12px -7px rgba(4, 120, 87, 0.55)`，深色 `inset 0 0 12px -7px rgba(52, 211, 153, 0.55)`，通过鼠标坐标径向遮罩按需显现。

### Named Rules

**The Hairline Over Drop-Shadow Rule.** 常规内容卡片与模块靠明度差和 1px 边框/环边建立层级，不为普通卡片或按钮添加厚重投影或发光外圈；`backdrop-blur` 与 `shadow-lg` 只属于悬浮导航、Tooltip 与模态层。

## Shapes

圆角按组件体量逐级递增，保持克制且前后一致：
- **小型浮层（6px / `rounded-md`）**：Tooltip 等轻量提示。
- **基础按钮（8px / `rounded-lg`）**：`Button` 与标准表单操作按钮。
- **标准卡片与输入框（12px / `rounded-xl`）**：`components/shadcn/card.tsx`、下载块、付费块（`buy-*`）与 `Input` / `Textarea`。
- **文章、机房与专题卡片（16px / `rounded-2xl`）**：`BlogPostCard`、`ProjectCard` 等大面积交互卡片。
- **移动端导航面板（24px / `rounded-3xl`）**：移动导航抽屉面板。
- **全圆角胶囊（9999px / `rounded-full`）**：`Badge`、顶部桌面导航胶囊、移动端菜单按钮、`Button variant="secondary"`（`components/ui/Button.tsx`）与下载块平台选择器。

### 墨绿 Focus Ring

全局 `app/globals.css` 已统一处理 `a`、`button`、`[role='button']`、`input`、`textarea`、`select` 和 `[tabindex]` 的 `:focus-visible`：

```css
box-shadow:
  0 0 0 2px var(--bg-color, var(--color-zinc-50)),
  0 0 0 4px color-mix(in srgb, var(--color-emerald-700) 55%, transparent);
```

深色主题使用 `color-mix(in srgb, var(--color-emerald-400) 60%, transparent)`。原生 `summary` 等不在全局选择器内的可聚焦元素，需要单独补 `focus-visible:ring-2 focus-visible:ring-emerald-700/70 dark:focus-visible:ring-emerald-400/70`。

### Named Rules

**The Native-Shape Focus Rule.** 全局 `:focus-visible` 双层墨绿焦点环必须继承控件自身的圆角，严禁在全局 focus 规则里写死 `border-radius`（防止胶囊按钮或下载块 `<select>` 聚焦时变方）。

## Components

### 卡片（Cards）

克制的细边框表面容器，不靠悬停重复渲染内容。
- **通用基础卡片（`components/shadcn/card.tsx`）**：12px 圆角（`rounded-xl`），`border border-zinc-200 bg-white text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100`，`CardDescription` 默认 `text-sm text-zinc-600 dark:text-zinc-400`。
- **文章封面卡片（`app/(main)/blog/BlogPostCard.tsx`）**：16px 圆角（`rounded-2xl`），16:9 封面图（`aspect-[240/135]`）配双主题 1px 细边框（`border-zinc-200/90 bg-white/90 dark:border-zinc-800 dark:bg-zinc-900/60`，置顶卡片配克制墨绿细环），标题下方展示 2 行摘要与左对齐等宽元信息，hover 边框与标题同步转为墨绿（`emerald-700` / `emerald-400`）并轻微上浮（`-translate-y-0.5`）。
- **机房卡片（`app/(main)/vps/ProjectCard.tsx`）**：16px 圆角（`rounded-2xl`）、20px 内边距（`p-5`），hover 轻微上浮并高亮墨绿边框（`hover:border-emerald-700/50 dark:hover:border-emerald-400/50`）与 spotlight 径向微光；hover 层只做高亮反馈，绝不重复渲染标题、描述或徽章。

### 徽章（Badges）

小尺寸胶囊标签，承载状态与元信息，不做大面积彩色贴纸（`components/shadcn/badge.tsx`）。
- **尺寸与形状**：全圆角胶囊，`px-2 py-0.5 text-[11px] font-medium ring-1`。
- **在用 / 推荐态（`default`）**：`bg-emerald-700/10 text-emerald-700 ring-emerald-700/20 dark:bg-emerald-400/10 dark:text-emerald-400 dark:ring-emerald-400/20`。
- **中性态（`secondary`）**：`bg-zinc-100 text-zinc-600 ring-zinc-900/5 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-white/10`。
- **线框态（`outline`）**：`border-zinc-200 text-zinc-600 dark:border-zinc-700 dark:text-zinc-300`。
- **限时优惠态（`offer`）**：`bg-orange-500/10 text-orange-700 ring-orange-500/20 dark:bg-orange-400/10 dark:text-orange-300 dark:ring-orange-400/20`。
- **版本号态（`version`）**：`bg-zinc-800 text-white ring-zinc-900/15 dark:bg-zinc-700 dark:text-zinc-100 dark:ring-white/15`。

### 按钮与链接（Buttons & Links）

克制实色与轻表面层级，拒绝渐变发光大色块（`components/ui/buttonStyles.ts`、`components/ui/Button.tsx`、`components/shadcn/button.tsx`）。
- **公共基础**：8px 圆角（`rounded-lg`）、`inline-flex items-center justify-center gap-2 text-sm font-medium transition`，禁用态 `disabled:pointer-events-none disabled:opacity-50`。
- **中性主按钮（`primary` / `default`）**：浅色 `bg-zinc-800 text-zinc-100 hover:bg-zinc-700`；深色 `dark:bg-zinc-200 dark:text-zinc-950 dark:hover:bg-zinc-300`。
- **墨绿强调 CTA（`download`）**：用于下载、付费解锁与核心表单提交——浅色 `bg-emerald-700 text-white hover:bg-emerald-800 active:bg-emerald-900`，深色 `dark:bg-emerald-400 dark:text-zinc-950 dark:hover:bg-emerald-300`。
- **墨绿线框（`accent-outline`）**：`border-emerald-700 text-emerald-700 hover:bg-emerald-700/10 dark:border-emerald-400 dark:text-emerald-400 dark:hover:bg-emerald-400/10`。
- **次按钮与幽灵按钮（`secondary` / `outline` / `ghost`）**：使用中性轻表面或细边框；`components/ui/Button.tsx` 的 `secondary` 保留胶囊形（`rounded-full`）。
- **文本链接**：正文默认 `emerald-700` / `dark:emerald-400` 带柔和下划线；导航与列表文本链接默认中性，hover 转为 `text-emerald-700` / `dark:hover:text-emerald-400`。

### 输入框与表单（Inputs & Forms）

轻表面、细边框、清晰的墨绿聚焦反馈（`components/shadcn/input.tsx`、`components/shadcn/textarea.tsx`）。
- **标准输入框**：44px 高度（`h-11`）、12px 圆角（`rounded-xl`）、`px-4 py-2 text-sm`，浅色 `border-zinc-300 bg-white focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20`，深色 `dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-emerald-400 dark:focus:ring-emerald-400/20`；紧凑场景允许 `rounded-lg border-zinc-900/10 dark:bg-zinc-700/[0.15]`。
- **必填与校验**：表单页（`/submit`、`/links` 等）统一绿色主按钮与必填星号，保留校验与反垃圾字段。
- **聚焦约定**：留言和评论输入默认不自动聚焦，避免移动端意外弹出键盘；仅明确的登录后评论流程可保留自动聚焦。

### 导航（Navigation）

悬浮于顶部的毛玻璃胶囊，用极细墨绿底线标识当前页（`app/(main)/NavigationBar.tsx`）。
- **桌面端**：`rounded-full` 渐变半透表面配 `backdrop-blur-md` 与鼠标跟随径向微光；激活项文字转为 `emerald-700` / `dark:emerald-400` 并附带 `1px` 渐变底线（`layoutId="active-nav-item"`）。
- **移动端**：`min-h-11 rounded-full` 触发按钮（文案规范为「菜单」），点击展开 24px 圆角抽屉面板与 `backdrop-blur-sm` 遮罩。

### Tooltip

复用 `components/ui/Tooltip.tsx` 的 Radix Tooltip + `ElegantTooltip` 模式：6px 圆角（`rounded-md`）、`px-3 py-1.5 text-xs font-medium`，浅色 `from-zinc-50/50 to-white/95 text-zinc-900`，深色 `dark:from-zinc-900/50 dark:to-zinc-800/95 dark:text-zinc-200`，配 `shadow-lg`、`ring-1`、`backdrop-blur` 与轻量缩放淡入（`scale: 0.96 → 1`）。

### 文章特色交互模块（下载块与付费块）

- **下载块（`components/portable-text/PortableTextDownload.tsx`）**：基于 `Card`（12px 圆角体系），与付费块统一视觉语言；多文件支持分组/筛选并标出「推荐/最新」，保留系统自动预选、切换同步更新 URL / 元信息 / SHA-256、一键复制反馈、锚点与免责声明，主按钮使用墨绿 `download` 变体并明示「夸克网盘下载（免提取码）」。
- **付费解锁块（`components/PurchaseBlock.tsx`，`#buy-*`）**：与下载块统一卡片圆角与层级，配醒目「付费资源」徽章；锁态补齐版本/平台/大小/跨设备重复下载说明；严禁未登录暴露真实下载链接；完整覆盖未登录、已登录未购、支付中、已解锁 4 种状态。

### 无障碍基线

- 图标按钮必须有可读的 `aria-label`；纯装饰图标使用 `aria-hidden="true"`。
- 键盘 focus 必须清晰可见，不能只依赖 hover；保留顶部 `SkipLink`。
- 文章左侧目录未激活项在浅色与深色模式下对比度须达到 `>= 4.5:1`。
- 动画遵守 `prefers-reduced-motion: reduce` 和 `MotionProvider` 的 `reducedMotion="user"` 设置。
- 重要信息不能只靠颜色表达，状态徽章与状态点旁应同时提供明确文字。

## Do's and Don'ts

### Do:
- **Do** 同步维护浅色（`#fafafa` + `#047857`）与深色（`#000212` / `#18181b` + `#34D399`）双主题，改动后在 1440px 桌面端与 390px 移动端同时验收对比度与布局。
- **Do** 复用现有组件与 Tailwind 语义（`components/shadcn/*`、`components/ui/*`、`Container`、`PageHeader`），保持下载块与付费块（`buy-*`）卡片圆角和按钮层级一致。
- **Do** 在 `Manrope` 之后使用明确的中文字体系统回退栈（`PingFang SC`、`HarmonyOS Sans SC`、`Microsoft YaHei`、`Noto Sans SC`、`sans-serif`），仅对技术名词、路径、版本号、校验和与编号使用 `font-mono`。
- **Do** 将次要文字对比度底线保持在浅色 `zinc-500`（正文与重要说明优先 `zinc-600`）与深色 `dark:text-zinc-400` / `dark:text-zinc-300`，目录未激活项达到 `>= 4.5:1`。
- **Do** 为状态点（如「运行中」）与徽章提供文字说明，为所有图标按钮补充 `aria-label`，并保留原业务功能（Sanity、Clerk、Neon、Resend、夸克链接、付费解锁逻辑与锚点）。

### Don't:
- **Don't** 引入渐变大色块、紫色模板风、过度发光或明显营销落地页视觉，也不要把 `zinc` + 墨绿双主题当成模板味改掉。
- **Don't** 堆砌价格对比表、排行榜、促销标签或无业务意义的统计条（`/vps` 联盟相关页面尤其如此）。
- **Don't** 让 12px 左右文字再叠加 `opacity-50` 等低透明度造成难读。
- **Don't** 把中文整页设为等宽字体，或引入巨型 CJK webfont。
- **Don't** 用 hover 重复渲染标题、描述或徽章；视觉 hover 层只做高亮、边框或背景反馈。
- **Don't** 给全局 `:focus-visible` focus ring 强制写死 `border-radius`。
- **Don't** 为图标按钮省略 `aria-label`，或让悬浮按钮遮挡正文内容。
- **Don't** 擅自增加 Footer 社交图标行、移动端悬浮反应条，或恢复自动封面 / `GeneratedCover` / `/api/og/post`。

## 文案语气

- 冷静、具体、第一人称，像维护者记录真实使用经验。
- 中文为主，技术名词保留准确英文；描述优先说明做了什么、为什么这样做、实际表现如何。
- 不写广告词、夸张承诺或泛泛的「顶级」「极致」「闭眼入」。
- aff 披露正常展示、直白透明：通过推广链接购买价格不变，站长获得少量佣金；不使用促销口吻。
- 延续「自建者 / 开源深度定制 / 持续维护」的产品口径，不写 fork 对比或贬低其他方案的话术。
