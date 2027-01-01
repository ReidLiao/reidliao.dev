import {
  ArrowUpRight,
  Box,
  Database,
  FileText,
  Globe,
  HardDrive,
  Heart,
  KeyRound,
  Layers,
  Link2,
  Mail,
  MessageSquare,
  Server,
  ShieldCheck,
  Terminal,
  Zap,
} from 'lucide-react'
import { type Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import { GitHubIcon } from '~/assets'
import { ArticleShare } from '~/components/ArticleShare'
import { BreadcrumbJsonLd } from '~/components/BreadcrumbJsonLd'
import { Alert } from '~/components/shadcn/alert'
import { Badge } from '~/components/shadcn/badge'
import { Button } from '~/components/shadcn/button'
import { Container } from '~/components/ui/Container'
import { pageHeaderContainerClassName } from '~/components/ui/PageHeader'
import { env } from '~/env.mjs'
import { pageMetadata } from '~/lib/page-metadata'
import { getChangelogs } from '~/sanity/queries'

import {
  AboutChangelogTimeline,
  AboutHeroReveal,
  CopyTextButton,
} from './AboutInteractive'

const title = '关于青柠夜栈'
const description =
  '了解 0xDarkLime 如何搭建和维护青柠夜栈，包括服务器选型、Docker 部署流程与技术栈，以及本站的下载策略和更新记录。'

const quickJumpLinks = [
  { href: '#content-focus', index: '01', label: '内容定位' },
  { href: '#download-strategy', index: '02', label: '下载策略' },
  { href: '#server-selection', index: '03', label: '服务器' },
  { href: '#deployment-principles', index: '04', label: '部署流程' },
  { href: '#tech-stack', index: '05', label: '技术栈' },
  { href: '#changelog', index: '06', label: '更新记录' },
  { href: '#contact', index: '07', label: '联系互动' },
] as const

const contentTopics = [
  {
    index: '01',
    icon: Layers,
    title: '全栈建站架构',
    detail: 'Next.js App Router、数据库、CMS、认证与邮件系统的整合实践。',
  },
  {
    index: '02',
    icon: Box,
    title: 'Docker 容器化',
    detail: '镜像构建、Compose 编排、生产部署与跨平台交叉编译经验。',
  },
  {
    index: '03',
    icon: Terminal,
    title: '系统运维实战',
    detail: 'Linux 服务管理、反向代理、监控告警与线上故障排查。',
  },
  {
    index: '04',
    icon: HardDrive,
    title: '软件 & 机房',
    detail: '文章内多平台下载块分享工具；机房页收录长期自用的 VPS 与线路。',
  },
] as const

const serverHighlights = [
  '完整 root 权限，可自由定制内核参数与服务',
  '资源配额可控，适合稳定运行个人服务',
  '带宽稳定，适合长期跑站和开发测试',
] as const

const deploymentSteps = [
  {
    step: '01',
    label: '本地交叉构建',
    detail: '本地用 Docker Buildx 构建 linux/amd64 镜像',
  },
  {
    step: '02',
    label: '导出与上传',
    detail: '导出 .tar 并通过 SFTP 上传至 VPS',
  },
  {
    step: '03',
    label: '容器编排运行',
    detail: '用 Dockge 以纯镜像模式运行容器',
  },
  {
    step: '04',
    label: '反向代理上线',
    detail: '由 Nginx Proxy Manager 反代至 reidliao.dev',
  },
] as const

const deployReasons = [
  {
    title: '全程可控',
    detail: '镜像、反代、环境变量、日志策略均按自己的节奏配置与排查。',
  },
  {
    title: '便于迁移',
    detail: '换 VPS、换机房时带走配置与镜像即可，链路清晰可复现。',
  },
  {
    title: '运维即积累',
    detail: '从构建镜像到排障上线，实践过程本身就是可复用的技术记录。',
  },
] as const

const techStackGroups = [
  {
    title: 'VPS 容器运行层',
    tag: 'Self-hosted · 3',
    summary: '在 2GB 内存 VPS 内以纯镜像方式运行，负责页面渲染、容器编排与公网接入。',
    items: [
      {
        name: 'Next.js 16',
        icon: Globe,
        role: 'App Router 全栈应用与静态/动态渲染',
      },
      {
        name: 'Docker',
        icon: Box,
        role: '本机 Buildx 交叉构建与 VPS 纯镜像运行',
      },
      {
        name: 'Nginx Proxy Manager',
        icon: ShieldCheck,
        role: '反向代理、SSL 证书与公网接入层',
      },
    ],
  },
  {
    title: '外部托管与数据层',
    tag: 'Managed · 5',
    summary: '将数据库、内容库、缓存、鉴权与邮件投递交由轻量托管服务分担内存压力。',
    items: [
      {
        name: 'Neon PostgreSQL',
        icon: Database,
        role: '留言、评论、订阅与订单数据持久化',
      },
      {
        name: 'Sanity CMS',
        icon: FileText,
        role: '文章、机房与资源内容管理及 Webhook 刷新',
      },
      {
        name: 'Upstash Redis',
        icon: Zap,
        role: '文章浏览量、互动反应与访客统计缓存',
      },
      {
        name: 'Clerk Auth',
        icon: KeyRound,
        role: '留言互动登录态与站长后台身份校验',
      },
      {
        name: 'Resend',
        icon: Mail,
        role: '邮件订阅确认、通知与 Newsletter 投递',
      },
    ],
  },
] as const

const contactLinks = [
  {
    href: '/guestbook',
    icon: MessageSquare,
    title: '留言墙',
    detail: '交流技术折腾或反馈失效链接',
  },
  {
    href: '/links',
    icon: Link2,
    title: '友情链接与申请',
    detail: '查看已审核名单或提交友链申请',
  },
  {
    href: '/vps',
    icon: Server,
    title: '自用机房',
    detail: '长期跑站实测的 VPS 与线路优惠',
  },
  {
    href: '/donate',
    icon: Heart,
    title: '捐赠支持',
    detail: '支持本站 VPS 与域名续费',
  },
] as const

export const metadata = {
  title,
  description,
  alternates: pageMetadata('/about').alternates,
  openGraph: {
    ...pageMetadata('/about').openGraph,
    title,
    description,
  },
  twitter: {
    title,
    description,
    card: 'summary_large_image',
  },
} satisfies Metadata

function SectionHeading({
  index,
  title: heading,
  subtitle,
}: {
  index: string
  title: string
  subtitle: string
}) {
  return (
    <header className="border-b border-zinc-200/80 pb-4 dark:border-zinc-800">
      <div className="flex items-baseline gap-2.5">
        <span className="font-mono text-xs font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
          {index}
        </span>
        <h2 className="text-xl font-bold tracking-tight text-balance text-zinc-900 sm:text-2xl dark:text-zinc-100">
          {heading}
        </h2>
      </div>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-pretty text-zinc-600 dark:text-zinc-400">
        {subtitle}
      </p>
    </header>
  )
}

export default async function AboutPage() {
  const changelog = await getChangelogs()
  const latestRelease = changelog.find(
    (entry) => entry.kind === 'release' && Boolean(entry.version)
  )
  const latestEntry = changelog[0]

  return (
    <Container className={pageHeaderContainerClassName}>
      <BreadcrumbJsonLd
        items={[
          { name: '首页', path: '/' },
          { name: title, path: '/about' },
        ]}
      />
      <ArticleShare
        label="分享页面"
        title={title}
        description={description}
        url={new URL('/about', env.NEXT_PUBLIC_SITE_URL).href}
      />

      {/* 首屏：与 /blog、/vps 保持一致的顶距 + 移动端横排资料卡 */}
      <section aria-labelledby="about-heading" className="pb-8 sm:pb-10">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(290px,0.8fr)] lg:items-start lg:gap-10">
          <AboutHeroReveal className="min-w-0">
            <h1
              id="about-heading"
              className="text-4xl font-bold tracking-tight text-balance text-zinc-900 sm:text-5xl dark:text-zinc-100"
            >
              关于青柠夜栈
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-pretty text-zinc-600 dark:text-zinc-400">
              我是青柠夜栈（
              <span translate="no" className="font-mono text-[0.92em]">
                reidliao.dev
              </span>
              ）的搭建与维护者，专注
              <strong className="font-semibold text-emerald-700 dark:text-emerald-400">
                全栈建站
              </strong>
              、
              <strong className="font-semibold text-emerald-700 dark:text-emerald-400">
                Docker 自建
              </strong>
              与
              <strong className="font-semibold text-emerald-700 dark:text-emerald-400">
                系统运维
              </strong>
              实践，分享踩过坑的笔记、自用云服务实测与软件工具。
            </p>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-pretty text-zinc-600 sm:text-base dark:text-zinc-400">
              从本机交叉构建 Docker 镜像、Nginx 反向代理到 Redis
              缓存、认证与邮件通知，这台服务器的每个细节都由我亲手维护。
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button
                asChild
                variant="download"
                className="min-h-11 touch-manipulation sm:h-10 sm:min-h-10"
              >
                <Link
                  href="https://github.com/ReidLiao/reidliao.dev"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <GitHubIcon aria-hidden="true" className="size-4" />
                  查看源码
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="min-h-11 touch-manipulation sm:h-10 sm:min-h-10"
              >
                <Link href="/guestbook">
                  <MessageSquare aria-hidden="true" className="size-4" />
                  留言交流
                </Link>
              </Button>
            </div>
          </AboutHeroReveal>

          {/* 站长与站点名片：移动端横排省空间，桌面端紧凑卡片 */}
          <AboutHeroReveal delay={0.06} className="min-w-0">
            <aside
              aria-label="站长与站点名片"
              className="rounded-2xl border border-zinc-200 bg-white/90 p-4 sm:p-5 dark:border-zinc-800 dark:bg-zinc-900/70"
            >
              <div className="flex items-center gap-4 lg:items-start">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-full bg-zinc-900 ring-2 ring-emerald-700/25 sm:size-20 dark:ring-emerald-400/30">
                  <Image
                    src="/avatar.png"
                    alt="0xDarkLime 卡通形象"
                    width={160}
                    height={160}
                    priority
                    className="size-full object-cover object-top"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p
                      translate="no"
                      className="font-mono text-base font-bold tracking-tight text-zinc-900 dark:text-zinc-100"
                    >
                      0xDarkLime
                    </p>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700/10 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-700/20 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/25">
                      <span
                        aria-hidden="true"
                        className="size-1.5 rounded-full bg-emerald-700 motion-safe:animate-pulse dark:bg-emerald-400"
                      />
                      在线运维
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    &lt;开发者/&gt; · 架构师 · 软件迷 · 自建者
                  </p>
                </div>
              </div>

              <dl className="mt-4 space-y-2 border-t border-zinc-200/80 pt-3.5 text-xs dark:border-zinc-800">
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-zinc-600 dark:text-zinc-400">运行节点</dt>
                  <dd className="font-mono text-zinc-900 dark:text-zinc-200">
                    腾讯云 · 香港 · Ubuntu
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-zinc-600 dark:text-zinc-400">当前版本</dt>
                  <dd className="font-mono tabular-nums text-zinc-900 dark:text-zinc-200">
                    {latestRelease?.version ?? '持续维护'}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-zinc-600 dark:text-zinc-400">最近更新</dt>
                  <dd className="font-mono tabular-nums text-zinc-900 dark:text-zinc-200">
                    {latestEntry?.date ?? '—'}
                  </dd>
                </div>
              </dl>
            </aside>
          </AboutHeroReveal>
        </div>

        {/* 7 个主要区块页内快速跳转条 */}
        <nav
          aria-label="页面区块快速跳转"
          className="mt-7 border-y border-zinc-200/80 py-2.5 dark:border-zinc-800"
        >
          <ul className="flex items-center gap-1 overflow-x-auto sm:flex-wrap sm:overflow-visible">
            {quickJumpLinks.map((item) => (
              <li key={item.href} className="shrink-0">
                <a
                  href={item.href}
                  className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-emerald-700 sm:min-h-8 dark:text-zinc-300 dark:hover:bg-zinc-800/80 dark:hover:text-emerald-400"
                >
                  <span className="font-mono text-[11px] tabular-nums text-emerald-700 dark:text-emerald-400">
                    {item.index}
                  </span>
                  <span>{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      {/* 主体章节：按工程手册节奏紧凑编排 */}
      <div className="mt-4 space-y-14 sm:mt-6 sm:space-y-20">
        {/* 01 · 内容定位 + 02 · 下载策略 */}
        <section id="content-focus" className="scroll-mt-24 sm:scroll-mt-28">
          <SectionHeading
            index="01"
            title="内容定位"
            subtitle="不追流量热点，只分享踩过坑、在线上验证过的技术实践。"
          />

          <div className="mt-5 grid divide-y divide-zinc-200/80 overflow-hidden rounded-2xl border border-zinc-200 bg-white/85 sm:grid-cols-2 sm:divide-y-0 dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900/60">
            {contentTopics.map((topic, idx) => {
              const Icon = topic.icon
              return (
                <article
                  key={topic.title}
                  className={`p-4 sm:p-5 ${
                    idx % 2 === 0
                      ? 'sm:border-r sm:border-zinc-200/80 dark:sm:border-zinc-800'
                      : ''
                  } ${
                    idx >= 2
                      ? 'sm:border-t sm:border-zinc-200/80 dark:sm:border-zinc-800'
                      : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-700/10 text-emerald-700 ring-1 ring-emerald-700/15 dark:bg-emerald-400/10 dark:text-emerald-400 dark:ring-emerald-400/20">
                        <Icon aria-hidden="true" className="size-4" />
                      </span>
                      <h3 className="text-sm font-semibold text-zinc-900 sm:text-base dark:text-zinc-100">
                        {topic.title}
                      </h3>
                    </div>
                    <span className="font-mono text-xs tabular-nums text-zinc-600 dark:text-zinc-400">
                      {topic.index}
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-pretty text-zinc-600 dark:text-zinc-400">
                    {topic.detail}
                  </p>
                </article>
              )
            })}
          </div>

          <div
            id="download-strategy"
            className="mt-5 scroll-mt-24 rounded-2xl border border-zinc-200 bg-white/80 p-4 sm:mt-6 sm:scroll-mt-28 sm:p-5 dark:border-zinc-800 dark:bg-zinc-900/50"
          >
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <span className="font-mono text-xs font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                02
              </span>
              <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                下载策略
              </h3>
              <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">
                / 夸克网盘直链分发
              </span>
            </div>
            <Alert
              variant="info"
              className="mt-3 px-3.5 py-2.5 text-sm leading-relaxed"
            >
              统一通过夸克网盘分发，无需提取码，本站不托管文件。
            </Alert>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-pretty text-zinc-600 dark:text-zinc-400">
              文章内的下载块支持多平台、多版本，并按当前系统自动预选。链接失效欢迎在{' '}
              <Link
                href="/guestbook"
                className="font-medium text-emerald-700 underline decoration-emerald-700/40 underline-offset-4 transition-colors hover:text-emerald-800 hover:decoration-emerald-800 dark:text-emerald-400 dark:decoration-emerald-400/40 dark:hover:text-emerald-300"
              >
                留言墙
              </Link>{' '}
              反馈。
            </p>
          </div>
        </section>

        {/* 03 · 服务器选择 + 04 · Docker 部署流程 */}
        <section id="server-selection" className="scroll-mt-24 sm:scroll-mt-28">
          <SectionHeading
            index="03"
            title="服务器与部署"
            subtitle="本机交叉构建、服务器纯镜像运行，2GB 内存 VPS 也能稳定承载整套个人服务。"
          />

          <div className="mt-5 space-y-5 sm:space-y-6">
            {/* 服务器规格面板 */}
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white/85 dark:border-zinc-800 dark:bg-zinc-900/60">
              <div className="p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                      服务器选择
                    </h3>
                    <Badge variant="default">腾讯云 · 香港 · Ubuntu</Badge>
                  </div>
                  <Link
                    href="/vps"
                    className="group inline-flex min-h-11 touch-manipulation items-center gap-1 text-sm font-medium text-emerald-700 underline-offset-4 transition-colors hover:text-emerald-800 hover:underline sm:min-h-8 dark:text-emerald-400 dark:hover:text-emerald-300"
                  >
                    到机房页查看自用服务与优惠
                    <span
                      aria-hidden="true"
                      className="transition-transform group-hover:translate-x-0.5"
                    >
                      →
                    </span>
                  </Link>
                </div>

                <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-pretty text-zinc-600 dark:text-zinc-400">
                  本站运行在{' '}
                  <a
                    href="https://curl.qcloud.com/QUHfIJik"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-baseline gap-0.5 font-medium text-emerald-700 underline decoration-emerald-700/40 underline-offset-4 transition-colors hover:text-emerald-800 hover:decoration-emerald-800 dark:text-emerald-400 dark:decoration-emerald-400/40 dark:hover:text-emerald-300"
                  >
                    腾讯云
                    <ArrowUpRight
                      aria-hidden="true"
                      className="inline size-3.5 translate-y-0.5"
                    />
                  </a>{' '}
                  轻量应用服务器上（香港节点），系统环境为 Ubuntu。
                </p>
                <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                  说明：上述腾讯云链接含推广参数，通过该链接购买价格不变，站长会获得少量佣金用于续费。
                </p>
              </div>

              <ul className="grid divide-y divide-zinc-200/80 border-t border-zinc-200/80 bg-zinc-50/70 sm:grid-cols-3 sm:divide-x sm:divide-y-0 dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900/40">
                {serverHighlights.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2 px-4 py-3 text-xs leading-relaxed text-zinc-700 sm:text-sm dark:text-zinc-300"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 size-1.5 shrink-0 rounded-full bg-emerald-700 dark:bg-emerald-400"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 04 · 部署理念与四步流水线 */}
            <div
              id="deployment-principles"
              className="scroll-mt-24 sm:scroll-mt-28"
            >
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-xs font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                  04
                </span>
                <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  Docker 部署流程与自建原则
                </h3>
              </div>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-pretty text-zinc-600 dark:text-zinc-400">
                青柠夜栈是基于开源深度定制、持续维护的个人自建博客，采用{' '}
                <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                  Docker 容器化自建
                </strong>
                跑在自有 VPS 上。源码在 GitHub 公开，按自建运维场景持续迭代。
              </p>

              {/* 单容器四步流水线 */}
              <ol
                aria-label="Docker 四步部署流程"
                className="mt-4 grid divide-y divide-zinc-200/80 overflow-hidden rounded-2xl border border-zinc-200 bg-white/85 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900/60"
              >
                {deploymentSteps.map((item, idx) => (
                  <li
                    key={item.step}
                    className={`p-4 ${
                      idx % 2 === 0
                        ? 'sm:border-r sm:border-zinc-200/80 dark:sm:border-zinc-800'
                        : ''
                    } ${
                      idx >= 2
                        ? 'sm:border-t sm:border-zinc-200/80 lg:border-t-0 dark:sm:border-zinc-800'
                        : ''
                    } ${
                      idx === 1
                        ? 'lg:border-r lg:border-zinc-200/80 dark:lg:border-zinc-800'
                        : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                        STEP {item.step}
                      </span>
                      <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        {item.label}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-600 sm:text-sm dark:text-zinc-400">
                      {item.detail}
                    </p>
                  </li>
                ))}
              </ol>

              {/* 三条自建原则紧凑条 */}
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {deployReasons.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-xl border border-zinc-200/85 bg-zinc-50/80 px-4 py-3.5 dark:border-zinc-800 dark:bg-zinc-900/45"
                  >
                    <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {item.title}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 sm:text-sm dark:text-zinc-400">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 05 · 技术栈与在用服务（2 组紧凑工程矩阵） */}
        <section id="tech-stack" className="scroll-mt-24 sm:scroll-mt-28">
          <SectionHeading
            index="05"
            title="技术栈与在用服务"
            subtitle="前后端收敛在同一 Next.js 应用内，将 VPS 容器运行层与外部托管数据层清晰拆分，兼顾可控性与低维护成本。"
          />

          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            {techStackGroups.map((group) => (
              <div
                key={group.title}
                className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white/85 dark:border-zinc-800 dark:bg-zinc-900/60"
              >
                <div className="border-b border-zinc-200/80 bg-zinc-50/75 px-4 py-3.5 sm:px-5 dark:border-zinc-800 dark:bg-zinc-900/50">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-zinc-900 sm:text-base dark:text-zinc-100">
                      {group.title}
                    </h3>
                    <span className="font-mono text-xs tabular-nums text-emerald-700 dark:text-emerald-400">
                      {group.tag}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {group.summary}
                  </p>
                </div>

                <ul className="divide-y divide-zinc-200/80 dark:divide-zinc-800">
                  {group.items.map((item) => {
                    const Icon = item.icon
                    return (
                      <li
                        key={item.name}
                        className="flex items-start gap-3 px-4 py-3 sm:px-5"
                      >
                        <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-700/10 text-emerald-700 ring-1 ring-emerald-700/15 dark:bg-emerald-400/10 dark:text-emerald-400 dark:ring-emerald-400/20">
                          <Icon aria-hidden="true" className="size-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p
                            translate="no"
                            className="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100"
                          >
                            {item.name}
                          </p>
                          <p className="mt-0.5 text-xs leading-relaxed text-zinc-600 sm:text-sm dark:text-zinc-400">
                            {item.role}
                          </p>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* 06 · 更新记录 */}
        <section id="changelog" className="scroll-mt-24 sm:scroll-mt-28">
          <SectionHeading
            index="06"
            title="更新记录"
            subtitle="运维与站点大事记——不记流水账，只记值得回看的节点。"
          />

          <div className="mt-6">
            <AboutChangelogTimeline entries={changelog} />
          </div>
        </section>

        {/* 07 · 联系与互动：移动端先展示邮箱与站内入口，桌面端左 2/3 + 右 1/3 微信卡 */}
        <section id="contact" className="scroll-mt-24 sm:scroll-mt-28">
          <SectionHeading
            index="07"
            title="联系与互动"
            subtitle="欢迎交流技术折腾、反馈链接问题，或提交友情链接申请。"
          />

          <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3 lg:items-stretch">
            {/* 左列（桌面 2/3，移动端排第 1）：邮箱卡 + 4 条站内入口 */}
            <div className="flex min-w-0 flex-col gap-4 lg:col-span-2">
              <div className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white/85 p-5 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800 dark:bg-zinc-900/60">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    <Mail
                      aria-hidden="true"
                      className="size-4 text-emerald-700 dark:text-emerald-400"
                    />
                    电子邮箱
                  </div>
                  <p
                    translate="no"
                    className="mt-1 break-all font-mono text-lg font-bold tracking-tight text-zinc-900 sm:text-xl dark:text-zinc-100"
                  >
                    hi@reidliao.dev
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <CopyTextButton
                    value="hi@reidliao.dev"
                    label="复制邮箱"
                    copiedLabel="已复制邮箱"
                  />
                  <a
                    href="mailto:hi@reidliao.dev"
                    className="inline-flex min-h-11 touch-manipulation items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-emerald-700/45 hover:text-emerald-700 sm:min-h-9 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-emerald-400/45 dark:hover:text-emerald-400"
                  >
                    发送邮件
                    <ArrowUpRight aria-hidden="true" className="size-3.5" />
                  </a>
                </div>
              </div>

              <nav
                aria-label="站内互动与服务入口"
                className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white/85 lg:flex-1 dark:border-zinc-800 dark:bg-zinc-900/60"
              >
                <ul className="flex flex-col divide-y divide-zinc-200/80 lg:flex-1 dark:divide-zinc-800">
                  {contactLinks.map((item) => {
                    const Icon = item.icon
                    return (
                      <li key={item.href} className="lg:flex lg:flex-1">
                        <Link
                          href={item.href}
                          className="group flex min-h-16 w-full touch-manipulation items-center justify-between gap-4 px-4 py-3 transition-colors duration-150 hover:bg-zinc-50 sm:px-5 lg:h-full dark:hover:bg-zinc-800/50"
                        >
                          <div className="flex min-w-0 items-center gap-3.5">
                            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-emerald-700 ring-1 ring-zinc-200/80 transition-colors group-hover:bg-emerald-700/10 group-hover:ring-emerald-700/20 dark:bg-zinc-800 dark:text-emerald-400 dark:ring-zinc-700/80 dark:group-hover:bg-emerald-400/10 dark:group-hover:ring-emerald-400/25">
                              <Icon aria-hidden="true" className="size-4" />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-zinc-900 transition-colors group-hover:text-emerald-700 dark:text-zinc-100 dark:group-hover:text-emerald-400">
                                {item.title}
                              </p>
                              <p className="mt-0.5 text-xs leading-snug text-zinc-600 sm:truncate dark:text-zinc-400">
                                {item.detail}
                              </p>
                            </div>
                          </div>
                          <span
                            aria-hidden="true"
                            className="shrink-0 text-sm text-zinc-500 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-emerald-700 dark:text-zinc-400 dark:group-hover:text-emerald-400"
                          >
                            →
                          </span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </nav>
            </div>

            {/* 右列（桌面 1/3，移动端排第 2）：微信公众号卡片 */}
            <aside
              aria-label="微信公众号订阅"
              className="flex flex-col items-center justify-center rounded-2xl border border-zinc-200 bg-white/85 px-5 py-6 text-center lg:col-span-1 lg:py-5 dark:border-zinc-800 dark:bg-zinc-900/60"
            >
              <div className="flex flex-col items-center">
                <div className="w-fit shrink-0 rounded-2xl bg-white p-2 ring-1 ring-zinc-900/10 dark:bg-white/95 dark:ring-white/15">
                  <Image
                    src="/wechat-qrcode.png"
                    alt="青柠夜栈 微信公众号二维码（Reidliao.dev）"
                    width={176}
                    height={176}
                    loading="lazy"
                    className="block aspect-square size-[176px] shrink-0 rounded-xl object-contain"
                  />
                </div>
                <p className="mt-3.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  微信公众号
                </p>
                <p
                  translate="no"
                  className="mt-0.5 font-mono text-sm font-bold tracking-tight text-zinc-900 dark:text-zinc-100"
                >
                  Reidliao.dev
                </p>
                <p className="mt-1.5 max-w-[240px] text-xs leading-relaxed text-pretty text-zinc-600 dark:text-zinc-400">
                  微信扫一扫或搜索名称即可关注，获取技术折腾与运维笔记更新。
                </p>
                <div className="mt-3">
                  <CopyTextButton
                    value="Reidliao.dev"
                    label="复制公众号名"
                    copiedLabel="已复制名称"
                    variant="secondary"
                  />
                </div>
              </div>
            </aside>
          </div>
        </section>
      </div>
    </Container>
  )
}

export const revalidate = 60
