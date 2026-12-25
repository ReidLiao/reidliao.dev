export const changelog = [
  {
    date: '2026-12-12',
    title: '分享图瘦身与移动端优化',
    version: 'v1.5.0',
    detail:
      '分享图体积缩减 86.8%，优化移动导航、组件、加载性能及头像样式，修复代码块和移动端邮件模板。',
  },
  {
    date: '2026-12-03',
    title: '资源页正式上线',
    version: 'v1.4.0',
    detail:
      '全站接入 shadcn/ui，优化内容组件、交互体验及 SEO。',
  },
  {
    date: '2026-11-22',
    title: '迁移至腾讯云',
    version: 'v1.3.0',
    detail:
      '博客从 DMIT 迁移至腾讯云轻量应用服务器（香港节点）；Next.js 升级至 16，缓存策略与速度优化同步落地。',
  },
  {
    date: '2026-09-25',
    title: '安全与体验加固',
    detail:
      '完成 favicon、图片代理与 link-preview 的 SSRF 防护，统一接口错误返回；浏览量统计改为非阻塞；页脚新增 IPv6 Ready 标识，并集中改进无障碍与次要文字对比度。',
  },
  {
    date: '2026-07',
    title: '正式上线',
    detail:
      'Clerk 生产环境、robots/sitemap；机房页（/vps）收录长期自用线路；下载块、发布即时刷新与自建栈收口，正式对外开放。',
  },
  {
    date: '2026-07',
    title: '内容与体验深化',
    detail:
      '正文下载块（多平台/自动预选/提取码）、视频嵌入、文字颜色与高亮；图片同源代理与磁盘缓存；Sanity Webhook 即时刷新；封面与 Studio 稳定性修复。',
  },
  {
    date: '2026-07',
    title: '上线打磨',
    detail:
      '统一品牌与 favicon，留言墙支持匿名短评，阅读进度条与主题切换过渡上线。',
  },
  {
    date: '2026-06',
    title: 'Docker 自建落地',
    detail:
      'Buildx 交叉编译 → 镜像推送 VPS → Dockge 运行 → NPM 反代对外。',
  },
  {
    date: '2026-05',
    title: '运行时收敛',
    detail:
      'API 跑在 Node；Geo 查询加 Redis 缓存，Footer 浏览量短缓存减负。',
  },
  {
    date: '2026-04',
    title: '项目起步',
    detail:
      '基于开源博客方案起步：替换域名与品牌，按自建场景裁剪功能，开始定制演进。',
  },
]
