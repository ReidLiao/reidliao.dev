import { type Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import Balancer from 'react-wrap-balancer'

import { GitHubIcon } from '~/assets'
import { BreadcrumbJsonLd } from '~/components/BreadcrumbJsonLd'
import { PeekabooLink } from '~/components/links/PeekabooLink'
import { Accordion } from '~/components/shadcn/accordion'
import { Alert } from '~/components/shadcn/alert'
import { Badge } from '~/components/shadcn/badge'
import { Card, CardDescription } from '~/components/shadcn/card'
import { Separator } from '~/components/shadcn/separator'
import { Container } from '~/components/ui/Container'
import { WechatSubscribe } from '~/components/WechatSubscribe'
import { url } from '~/lib'
import { pageMetadata } from '~/lib/page-metadata'
import { seo } from '~/lib/seo'

const title = '关于青柠夜栈'
const description = seo.description

const rolePills = ['Self-hosted', 'Docker', 'Ops'] as const

const techStack = [
  'Next.js 16',
  'Docker',
  'Nginx Proxy Manager',
  'Neon PostgreSQL',
  'Sanity CMS',
  'Upstash Redis',
  'Clerk Auth',
  'Resend',
]

const contentTopics = [
  {
    title: '全栈建站架构',
    detail: 'Next.js App Router、数据库、CMS、认证与邮件系统的整合实践。',
  },
  {
    title: 'Docker 容器化',
    detail: '镜像构建、Compose 编排、生产部署与跨平台交叉编译经验。',
  },
  {
    title: '系统运维实战',
    detail: 'Linux 服务管理、反向代理、监控告警与线上故障排查。',
  },
  {
    title: '软件 & 机房',
    detail:
      '文章内多平台下载块分享工具；机房页收录长期自用的 VPS 与线路。',
  },
]

const deployReasons = [
  {
    title: '全程可控',
    detail: '镜像、反代、环境变量、日志策略——按自己的节奏配置与排查。',
  },
  {
    title: '便于迁移',
    detail: '换 VPS、换机房时带走配置与进程即可，链路清晰可复现。',
  },
  {
    title: '运维即乐趣',
    detail: '从构建镜像到排障上线，折腾过程本身就是值得记录的技术资产。',
  },
]

const changelog = [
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

const [latestUpdate, ...earlierUpdates] = changelog

export const metadata = {
  title,
  description,
  alternates: pageMetadata('/about').alternates,
  openGraph: {
    ...pageMetadata('/about').openGraph,
    title,
    description,
    images: [{ url: url('/about/opengraph-image.png').href }],
  },
  twitter: {
    title,
    description,
    card: 'summary_large_image',
    images: [url('/about/twitter-image.png').href],
  },
} satisfies Metadata

const deploymentSteps = [
  '本地用 Docker Buildx 构建 amd64 镜像',
  '导出 .tar 并通过 SFTP 上传至 VPS',
  '用 Dockge 运行容器',
  '由 Nginx Proxy Manager 反代至 reidliao.dev',
]

export default function AboutPage() {
  return (
    <Container className="mt-16 sm:mt-32">
      <BreadcrumbJsonLd
        items={[
          { name: '首页', path: '/' },
          { name: title, path: '/about' },
        ]}
      />
      <header className="max-w-3xl">
        <p className="font-mono text-sm text-zinc-500 dark:text-zinc-400">
          /about
        </p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
          <span className="font-normal text-zinc-400 dark:text-zinc-500">
            关于
          </span>{' '}
          <span className="font-mono text-zinc-800 dark:text-zinc-100">
            青柠夜栈
          </span>
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
          <Balancer>{description}</Balancer>
        </p>
      </header>

      <section className="mt-12 border-t border-zinc-100 pt-10 dark:border-zinc-700/40">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start">
          <div className="relative mx-auto h-24 w-24 shrink-0 overflow-hidden rounded-full sm:mx-0">
            <Image
              src="/avatar-128.webp"
              alt="青柠夜栈"
              width={96}
              height={96}
              className="h-full w-full object-cover [clip-path:circle(46%_at_50%_50%)]"
            />
          </div>
          <div className="flex-1 text-center sm:text-left">
            <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
              {rolePills.map((pill) => (
                <Badge key={pill} variant="secondary">{pill}</Badge>
              ))}
            </div>
            <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              我维护着这台服务器的每一个细节：从 Docker 镜像构建、Nginx 反代，到 Redis
              缓存、认证与邮件通知。写博客、搭服务、测工具——保持好奇，折腾不止。
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3 sm:justify-start">
              <Link
                href="https://github.com/ReidLiao/reidliao.dev"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 text-xs font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
              >
                <GitHubIcon className="h-3.5 w-3.5" />
                查看源码
              </Link>
              <Link
                href="/vps"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-zinc-200 bg-transparent px-4 py-2 text-xs font-medium text-zinc-700 transition hover:border-emerald-700/40 hover:text-emerald-700 dark:border-zinc-700 dark:text-zinc-200 dark:hover:border-emerald-400/40 dark:hover:text-emerald-400"
              >
                自用机房
              </Link>
              <Link
                href="/guestbook"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-zinc-200 bg-transparent px-4 py-2 text-xs font-medium text-zinc-700 transition hover:border-emerald-700/40 hover:text-emerald-700 dark:border-zinc-700 dark:text-zinc-200 dark:hover:border-emerald-400/40 dark:hover:text-emerald-400"
              >
                留言交流
              </Link>
              <Link
                href="/donate"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-zinc-200 bg-transparent px-4 py-2 text-xs font-medium text-zinc-700 transition hover:border-emerald-700/40 hover:text-emerald-700 dark:border-zinc-700 dark:text-zinc-200 dark:hover:border-emerald-400/40 dark:hover:text-emerald-400"
              >
                捐赠
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-10 space-y-10 sm:mt-12 sm:space-y-12">
        <section id="server-selection">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              服务器选择
            </h2>
            <Badge variant="secondary">腾讯云 · Ubuntu</Badge>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            本站运行在
            <PeekabooLink
              href="https://curl.qcloud.com/QUHfIJik"
              target="_blank"
            >
              腾讯云
            </PeekabooLink>
            轻量应用服务器上（香港节点），系统环境为 Ubuntu。
          </p>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-zinc-600 marker:text-emerald-700 dark:text-zinc-400 dark:marker:text-emerald-400">
            <li>
              完整 root 权限，可自由定制内核参数与服务
            </li>
            <li>
              可预期的资源配额，适合长期稳定运行个人服务
            </li>
            <li>
              带宽稳定，适合长期跑站和开发测试
            </li>
          </ul>
          <Link href="/vps" className="mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm font-medium text-emerald-700 underline-offset-4 hover:underline dark:text-emerald-400">
            到机房页查看自用服务与优惠
            <span aria-hidden="true">→</span>
          </Link>
        </section>

        <section id="deployment-principles">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            部署理念
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            青柠夜栈是我独立维护的个人博客，跑在自有 VPS 上（早期基于某个开源方案起步，现已深度定制，原上游不再维护）。部署采用{' '}
            <strong className="text-zinc-800 dark:text-zinc-200">
              Docker 容器化自建
            </strong>
            。源码在 GitHub 公开，我会按自建场景持续迭代。
          </p>
          <ol aria-label="部署步骤" className="mt-4 list-inside list-decimal space-y-1.5 text-sm leading-relaxed text-zinc-600 marker:text-zinc-500 dark:text-zinc-400 dark:marker:text-zinc-400 sm:flex sm:flex-wrap sm:gap-x-5 sm:gap-y-1.5 sm:space-y-0">
            {deploymentSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {deployReasons.map((item) => (
              <Card key={item.title} className="p-4">
                <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  {item.title}
                </p>
                <CardDescription className="mt-2 text-xs leading-relaxed">
                  {item.detail}
                </CardDescription>
              </Card>
            ))}
          </div>
        </section>
      </div>

      <section
        id="tech-stack"
        className="mt-10 sm:mt-12"
      >
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          技术栈
        </h2>
        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
          构建与运行分离，小内存 VPS 也能稳定承载完整博客服务。
        </p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {techStack.map((item) => (
            <li key={item}><Badge variant="secondary">{item}</Badge></li>
          ))}
        </ul>
      </section>

      <section
        id="content-focus"
        className="mt-10 sm:mt-12"
      >
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          内容定位
        </h2>
        <p className="mt-3 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
          不追流量密码，只分享踩过坑、验证过的硬核干货。
        </p>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          {contentTopics.map((topic) => (
            <div key={topic.title}>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {topic.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                {topic.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        id="download-strategy"
        className="mt-10 sm:mt-12"
      >
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          下载策略
        </h2>
        <Alert variant="info" className="mt-3 max-w-2xl px-3 py-2 text-sm leading-relaxed">
          统一通过夸克网盘，无需提取码，本站不托管文件。
        </Alert>
        <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          文章内的下载块支持多平台、多版本，并按系统自动预选。链接失效欢迎在{' '}
          <PeekabooLink href="/guestbook">留言墙</PeekabooLink> 反馈。
        </p>
      </section>

      <Separator />

      <section id="changelog">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          更新记录
        </h2>
        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
          运维与站点大事记——不记流水账，只记值得回看的节点。
        </p>
        <div className="relative mt-6 pl-6 before:absolute before:top-2.5 before:bottom-[26px] before:left-0 before:w-px before:bg-zinc-200 dark:before:bg-zinc-700">
          <div className="relative flex flex-col gap-1 sm:flex-row sm:gap-4">
            <span
              aria-hidden="true"
              className="absolute -left-7 top-1.5 size-2 rounded-full border-2 border-emerald-700 bg-zinc-50 dark:border-emerald-400 dark:bg-zinc-900"
            />
            <time
              dateTime={latestUpdate.date}
              className="shrink-0 whitespace-nowrap pt-0.5 font-mono text-xs tabular-nums text-zinc-600 sm:w-24 dark:text-zinc-400"
            >
              {latestUpdate.date}
            </time>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">{latestUpdate.title}</p>
                {latestUpdate.version ? (
                  <Badge variant="secondary" className="bg-zinc-800 text-white ring-zinc-900/15 dark:bg-zinc-700 dark:text-zinc-100 dark:ring-white/15">
                    {latestUpdate.version}
                  </Badge>
                ) : null}
              </div>
              <p className="mt-1 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                {latestUpdate.detail}
              </p>
            </div>
          </div>
          <Accordion
            className="mt-4 mb-0 [&_summary]:relative [&_summary]:text-sm [&_summary]:text-zinc-900 [&_summary:hover]:text-zinc-900 [&_summary:focus-visible]:text-zinc-900 dark:[&_summary]:text-zinc-100 dark:[&_summary:hover]:text-zinc-100 dark:[&_summary:focus-visible]:text-zinc-100 [&_summary]:before:absolute [&_summary]:before:top-1/2 [&_summary]:before:-left-7 [&_summary]:before:size-2 [&_summary]:before:-translate-y-1/2 [&_summary]:before:rounded-full [&_summary]:before:border-2 [&_summary]:before:border-zinc-400 [&_summary]:before:bg-zinc-50 dark:[&_summary]:before:border-zinc-600 dark:[&_summary]:before:bg-zinc-900"
            items={earlierUpdates.map(({ date, title, detail }) => ({
              _key: `${date}-${title}`,
              title: `${date} ${title}`,
              content: detail,
            }))}
          />
        </div>
      </section>

      <section className="mt-10 border-t border-zinc-100 pt-6 dark:border-zinc-700/40">
        <div className="max-w-xl lg:max-w-[max(var(--container-xl),66.6667%)]">
          <WechatSubscribe />
        </div>
      </section>

      <section className="mt-10 border-t border-zinc-100 pt-6 dark:border-zinc-700/40">
        <Link href="/links" className="group inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-zinc-800 transition hover:text-emerald-700 dark:text-zinc-200 dark:hover:text-emerald-400">
          友情链接与申请
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
        </Link>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">查看已审核名单或提交友链申请。</p>
      </section>
    </Container>
  )
}

export const revalidate = 3600
