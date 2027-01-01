---
name: reidliao-blog-ui
description: Use this when designing, auditing, or modifying any UI page or component of the Chinese personal tech blog 青柠夜栈 (reidliao.dev).
---

# 青柠夜栈（reidliao.dev）专属 UI 改版规范

在为 reidliao.dev（Next.js + Tailwind CSS + Sanity + Neon + Clerk + Resend）审查、设计或修改任何页面与组件时，必须严格遵守以下品牌规范、协作流程与功能约束。

## 1. 品牌与视觉硬约束（不可覆盖）
- 双主题必须同步维护：完整支持浅色与深色模式，改动后必须同时验收双主题对比度。
- 固定配色：深色 zinc 基底（暗色背景 #000212 / zinc-900 面板），强调色为浅色 #047857、深色 #34D399，辅以克制青柠绿点缀；禁止把它当成模板味改掉。
- 中文字体栈：Manrope 之后必须声明明确的中文字体回退栈（PingFang SC、HarmonyOS Sans SC、Microsoft YaHei、Noto Sans SC、sans-serif）。
- 风格定位：中文硬核个人技术博客，文章阅读体验与信息层级优先，拒绝营销落地页式浮夸区块。

## 2. 标准改版流程（与通用 Skill 协同）
每次只针对单个页面或单个组件推进，严禁一次性重构全站：
1. 先用 impeccable critique 输出问题清单，等确认后再改代码。
2. 按需组合 impeccable distill / layout / typeset / adapt 落地改动。
3. 布局定型后按需用 emil-design-eng 打磨微交互，并用 impeccable polish 统一细节。
4. 提交前用 web-design-guidelines 按 file:line 检查对比度、键盘聚焦与可访问性。

## 3. 核心页面与文章模块约束
- 全局壳：公告改轻量可关闭顶条；手机端菜单叫「菜单」；悬浮联系按钮不压正文；保留双主题、Clerk 登录、RSS 与邮件订阅。
- 首页 / 与 /blog：首屏尽早露出「近期写作」；收敛推广栏占比；卡片补一行摘要、减少标题重复；公开列表隐藏测试帖；保留分类与分页参数。
- 文章详情 /blog/[slug]：压缩顶部封面高度；拉开 H2/H3 区分；左侧目录未激活项对比度 >= 4.5:1；含下载块或付费块时在文首提供直达锚点；保留进度条、代码复制、表情反应与段落留言。
- 文章内「下载块」：与付费块统一圆角与卡片体系；多文件支持分组/筛选并标出「推荐/最新」；主按钮明示「夸克网盘下载（免提取码）」；保留 Sanity 数据驱动、系统预选、切换同步更新 URL/元信息/SHA-256、复制反馈、锚点与免责声明。
- 文章内「付费块」（buy-*）：加醒目「付费资源」徽章；锁态补齐版本/平台/大小/跨设备重复下载说明；严禁未登录暴露真实下载链接；完整验收未登录、已登录未购、支付中、已解锁 4 种状态。
- 其他页面：/vps 突出「本站在用」并保留联盟链接与声明；/guestbook 输入框默认 2-3 行高并显式展示 Markdown 提示；/about 去重文案并保留全部 # 锚点与折叠面板；/resources、/submit、/links、/donate、404 统一绿色主按钮与必填星号，保留校验、反垃圾字段、二维码与钱包复制。

## 4. 改完必查清单
- 1440px 桌面端与 390px 移动端均无横向滚动条、无悬浮按钮遮挡文字。
- 浅色与深色模式文字、目录、按钮、边框对比度均达标。
- 所有原有业务功能（Sanity、Clerk、Neon、Resend、夸克链接、付费解锁逻辑、锚点）完好。
