export type ChangelogKind = 'release' | 'update' | 'milestone'

export interface ChangelogEntry {
  date: string
  title: string
  version?: string
  kind: ChangelogKind
  detail: string
  highlights?: readonly string[]
}

export const changelog: readonly ChangelogEntry[] = [
  {
    date: '2026-12-31',
    title: '付费购买块、免费下载块统一与全站分享面板',
    kind: 'update',
    detail:
      '上线文章内付费购买块与后台订单管理；统一文章内免费下载块的样式与多平台选择交互；新增全站分享面板，覆盖文章详情页与 9 个主要页面。',
    highlights: ['付费购买块', '免费下载块统一', '全站分享面板'],
  },
  {
    date: '2026-12-29',
    title: '博客分类分页修复与 9 张页面分享图',
    kind: 'update',
    detail:
      '修复 /blog 分类筛选与分页参数同步问题；重制并统一全站 9 张页面分享图（OpenGraph / Twitter Image），补齐友链页分享图与图片替代文本。',
    highlights: ['/blog 分类与分页修复', '9 张页面分享图'],
  },
  {
    date: '2026-12-25',
    title: '12 项批量优化与登录会话修复',
    kind: 'update',
    detail:
      '集中落地 12 项站点优化（CSP 上报与安全响应头、图片代理缓存、动态 Sitemap 与 /llms.txt、响应式 Sanity 图片及博客列表路由重构），并修复 Clerk 登录状态恢复问题。',
    highlights: ['12 项批量优化', '登录会话修复', 'CSP 与 /llms.txt'],
  },
  {
    date: '2026-12-12',
    title: '分享图瘦身与移动端优化',
    version: 'v1.5.0',
    kind: 'release',
    detail:
      '分享图体积缩减 86.8%，优化移动导航、组件、加载性能及头像样式，修复代码块和移动端邮件模板。',
    highlights: ['分享图瘦身 86.8%', '移动导航与加载优化', '统一页头组件'],
  },
  {
    date: '2026-12-03',
    title: '资源页正式上线',
    version: 'v1.4.0',
    kind: 'release',
    detail:
      '资源页（/resources）正式上线，全站接入 shadcn/ui，优化内容组件、交互体验及 SEO。',
    highlights: ['资源页 /resources', '全站接入 shadcn/ui', 'SEO 优化'],
  },
  {
    date: '2026-11-22',
    title: '迁移至腾讯云',
    version: 'v1.3.0',
    kind: 'release',
    detail:
      '博客从 DMIT 迁移至腾讯云轻量应用服务器（香港节点）；Next.js 升级至 16，上线友链页（/links），缓存策略与速度优化同步落地。',
    highlights: ['迁移腾讯云香港节点', 'Next.js 16 升级', '友链页 /links'],
  },
  {
    date: '2026-10-24',
    title: '捐赠页、投稿入口与互动完善',
    version: 'v1.2.0',
    kind: 'release',
    detail:
      '上线捐赠页（/donate）与推荐投稿页（/submit），新增留言墙管理员回复、首次访问公告、悬浮联系按钮、无障碍跳转及 JSON-LD 结构化数据。',
    highlights: ['捐赠页 /donate', '投稿页 /submit', '留言回复与悬浮联系'],
  },
  {
    date: '2026-09-25',
    title: '安全与体验加固',
    version: 'v1.1.0',
    kind: 'release',
    detail:
      '完成 favicon、图片代理与 link-preview 的 SSRF 防护，统一接口错误返回；浏览量统计改为非阻塞；页脚新增 IPv6 Ready 标识，并集中改进无障碍与次要文字对比度。',
    highlights: ['SSRF 防护', '非阻塞浏览量统计', '无障碍与对比度优化'],
  },
  {
    date: '2026-08-06',
    title: '首个正式版本发布',
    version: 'v1.0.0',
    kind: 'release',
    detail:
      '补齐文章更新时间全链路（前台展示、Sitemap、JSON-LD 与 OG），完善 .dockerignore 与容器构建流程，完成首个正式版本收口。',
    highlights: ['文章更新时间全链路', 'Docker 构建收口'],
  },
  {
    date: '2026-07',
    title: '正式上线',
    kind: 'milestone',
    detail:
      'Clerk 生产环境、robots/sitemap；机房页（/vps）收录长期自用线路；下载块、发布即时刷新与自建栈收口，正式对外开放。',
  },
  {
    date: '2026-07',
    title: '内容与体验深化',
    kind: 'milestone',
    detail:
      '正文下载块（多平台/自动预选/提取码）、视频嵌入、文字颜色与高亮；图片同源代理与磁盘缓存；Sanity Webhook 即时刷新；封面与 Studio 稳定性修复。',
  },
  {
    date: '2026-07',
    title: '上线打磨',
    kind: 'milestone',
    detail:
      '统一品牌与 favicon，留言墙支持匿名短评，阅读进度条与主题切换过渡上线。',
  },
  {
    date: '2026-06',
    title: 'Docker 自建落地',
    kind: 'milestone',
    detail:
      'Buildx 交叉编译 → 镜像推送 VPS → Dockge 运行 → NPM 反代对外。',
  },
  {
    date: '2026-05',
    title: '运行时收敛',
    kind: 'milestone',
    detail:
      'API 跑在 Node；Geo 查询加 Redis 缓存，Footer 浏览量短缓存减负。',
  },
  {
    date: '2026-04',
    title: '项目起步',
    kind: 'milestone',
    detail:
      '基于开源博客方案起步：替换域名与品牌，按自建场景裁剪功能，开始定制演进。',
  },
]
