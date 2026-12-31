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
import Balancer from 'react-wrap-balancer'

import { GitHubIcon } from '~/assets'
import { ArticleShare } from '~/components/ArticleShare'
import { BreadcrumbJsonLd } from '~/components/BreadcrumbJsonLd'
import { PeekabooLink } from '~/components/links/PeekabooLink'
import { Alert } from '~/components/shadcn/alert'
import { Badge } from '~/components/shadcn/badge'
import { Container } from '~/components/ui/Container'
import { env } from '~/env.mjs'
import { pageMetadata } from '~/lib/page-metadata'
import { getChangelogs } from '~/sanity/queries'

import {
  AboutChangelogTimeline,
  AboutHeroReveal,
  CopyEmailButton,
} from './AboutInteractive'

const title = '关于青柠夜栈'
const description =
  '了解 0xDarkLime 如何搭建和维护青柠夜栈，包括服务器选型、Docker 部署流程与技术栈，以及本站的下载策略和更新记录。'

const rolePills = ['Self-hosted', 'Docker', 'Ops'] as const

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
    detail:
      '文章内多平台下载块分享工具；机房页收录长期自用的 VPS 与线路。',
  },
] as const

const serverHighlights = [
  '完整 root 权限，可自由定制内核参数与服务',
  '可预期的资源配额，适合长期稳定运行个人服务',
  '带宽稳定，适合长期跑站和开发测试',
] as const

const deploymentSteps = [
  {
    step: '01',
    label: '本地交叉构建',
    detail: '本地用 Docker Buildx 构建 amd64 镜像',
  },
  {
    step: '02',
    label: '导出与上传',
    detail: '导出 .tar 并通过 SFTP 上传至 VPS',
  },
  {
    step: '03',
    label: '容器编排运行',
    detail: '用 Dockge 运行容器',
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
] as const

const techStack = [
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

const interactiveCardClassName =
  'group rounded-[20px] border border-zinc-200/85 bg-white/85 p-6 shadow-[0_2px_12px_-4px_rgba(9,9,11,0.04)] transition-all duration-200 ease-out hover:-translate-y-1 hover:border-emerald-700/35 hover:shadow-[0_18px_36px_-14px_rgba(4,120,87,0.16)] motion-reduce:hover:translate-y-0 sm:p-7 dark:border-zinc-800/90 dark:bg-zinc-900/60 dark:shadow-none dark:hover:border-emerald-400/35 dark:hover:shadow-[0_18px_36px_-14px_rgba(52,211,153,0.14)]'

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
    <header className="relative overflow-hidden border-b border-zinc-200/80 pb-7 dark:border-zinc-800/85">
      <div className="relative flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
        <div className="relative z-10 min-w-0">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-xs font-semibold tracking-widest text-emerald-700 dark:text-emerald-400">
              {index}
            </span>
            <span
              aria-hidden="true"
              className="h-px w-6 bg-emerald-700/40 dark:bg-emerald-400/40"
            />
          </div>
          <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-100">
            {heading}
          </h2>
          <p className="mt-3 max-w-2xl text-[15px] leading-[1.8] text-zinc-500 dark:text-zinc-400">
            {subtitle}
          </p>
        </div>

        {/* 大号幽灵数字 */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 font-mono text-7xl leading-[0.85] font-bold tracking-tighter text-zinc-900/[0.055] select-none sm:static sm:shrink-0 sm:translate-y-1 sm:text-8xl sm:leading-[0.82] lg:text-[96px] dark:text-white/[0.055]"
        >
          {index}
        </span>
      </div>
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
    <Container.Outer>
      <div className="relative px-4 sm:px-8 lg:px-8">
        <div className="mx-auto max-w-[1200px]">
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

          {/* 首屏：高留白（96-120px）+ 局部 lime 径向光 + 圆形 3D 头像名片 */}
          <section
            aria-labelledby="about-heading"
            className="relative py-24 sm:py-28"
          >
            {/* 仅首屏局部 lime 径向光 */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-4 inset-y-0 -z-10 overflow-hidden sm:-inset-x-8"
            >
              <div className="h-full w-full bg-[radial-gradient(ellipse_58%_54%_at_76%_42%,rgba(132,204,22,0.14),rgba(4,120,87,0.05)_48%,transparent_76%)] dark:bg-[radial-gradient(ellipse_58%_54%_at_76%_42%,rgba(163,230,53,0.12),rgba(52,211,153,0.05)_48%,transparent_76%)]" />
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-xs text-zinc-500 dark:text-zinc-400">
              <span>/about</span>
              <span
                aria-hidden="true"
                className="text-zinc-300 dark:text-zinc-700"
              >
                /
              </span>
              <span className="inline-flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
                <span
                  aria-hidden="true"
                  className="h-3 w-0.5 rounded-full bg-lime-500 dark:bg-lime-400"
                />
                青柠夜栈 | Dark Lime Stack
              </span>
              <span
                aria-hidden="true"
                className="hidden text-zinc-300 sm:inline dark:text-zinc-700"
              >
                ·
              </span>
              <span className="hidden tracking-wide text-zinc-500 sm:inline dark:text-zinc-400">
                Tech · Life · Share
              </span>
            </div>

            <div className="mt-8 grid gap-12 lg:mt-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)] lg:items-center lg:gap-16">
              <AboutHeroReveal className="min-w-0">
                <h1
                  id="about-heading"
                  className="text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl dark:text-zinc-100"
                >
                  关于 青柠夜栈
                </h1>

                <p className="mt-7 max-w-xl text-base leading-[1.95] text-zinc-600 sm:text-[17px] dark:text-zinc-400">
                  <Balancer>
                    我是青柠夜栈的站长，专注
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
                    实践。分享踩过坑的笔记、自用云服务与软件工具。保持好奇，折腾不止。
                  </Balancer>
                </p>

                <p className="mt-4 max-w-xl text-[15px] leading-[1.95] text-zinc-600 sm:text-base dark:text-zinc-400">
                  我维护这台服务器的每个细节：Docker 镜像、Nginx 反代、Redis 缓存，以及
                  <span className="whitespace-nowrap">认证与邮件通知</span>
                  。写博客、搭服务、测工具。
                </p>

                <div className="mt-10 flex flex-wrap items-center gap-3">
                  <Link
                    href="https://github.com/ReidLiao/reidliao.dev"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-emerald-700 px-6 text-sm font-semibold text-white shadow-sm shadow-emerald-900/15 transition hover:bg-emerald-800 active:scale-[0.98] dark:bg-emerald-400 dark:text-zinc-950 dark:shadow-emerald-400/10 dark:hover:bg-emerald-300"
                  >
                    <GitHubIcon className="size-4" />
                    查看源码
                  </Link>
                  <Link
                    href="/vps"
                    className="inline-flex h-12 items-center gap-1.5 rounded-full border border-zinc-300/90 bg-transparent px-5 text-sm font-medium text-zinc-700 transition hover:border-emerald-700/50 hover:text-emerald-700 active:scale-[0.98] dark:border-zinc-700 dark:text-zinc-200 dark:hover:border-emerald-400/50 dark:hover:text-emerald-400"
                  >
                    自用机房
                  </Link>
                  <Link
                    href="/guestbook"
                    className="inline-flex h-12 items-center gap-1.5 rounded-full border border-zinc-300/90 bg-transparent px-5 text-sm font-medium text-zinc-700 transition hover:border-emerald-700/50 hover:text-emerald-700 active:scale-[0.98] dark:border-zinc-700 dark:text-zinc-200 dark:hover:border-emerald-400/50 dark:hover:text-emerald-400"
                  >
                    留言交流
                  </Link>
                  <Link
                    href="/donate"
                    className="inline-flex h-12 items-center gap-1.5 rounded-full border border-zinc-300/90 bg-transparent px-5 text-sm font-medium text-zinc-700 transition hover:border-emerald-700/50 hover:text-emerald-700 active:scale-[0.98] dark:border-zinc-700 dark:text-zinc-200 dark:hover:border-emerald-400/50 dark:hover:text-emerald-400"
                  >
                    捐赠
                  </Link>
                </div>
              </AboutHeroReveal>

              {/* 右侧：圆形 200px 3D 头像 + lime 渐变描边 + 柔光阴影 + 右下角在线运维徽标 */}
              <AboutHeroReveal delay={0.08} className="min-w-0">
                <aside
                  aria-label="站长与站点名片"
                  className="overflow-hidden rounded-[24px] border border-zinc-200/90 bg-white/90 shadow-[0_12px_40px_-16px_rgba(9,9,11,0.1)] backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-950/80 dark:shadow-[0_16px_48px_-16px_rgba(0,0,0,0.55)]"
                >
                  <div className="p-6 sm:p-8">
                    {/* 居中 200px 圆形头像舞台 */}
                    <div className="flex flex-col items-center text-center">
                      <div className="group/avatar relative mx-auto size-[200px]">
                        <div className="size-full rounded-full bg-gradient-to-tr from-emerald-600 via-lime-400 to-emerald-300 p-[3.5px] shadow-[0_0_34px_rgba(132,204,22,0.28),0_14px_30px_-12px_rgba(4,120,87,0.35)] transition-shadow duration-300 group-hover/avatar:shadow-[0_0_46px_rgba(132,204,22,0.38),0_18px_36px_-12px_rgba(4,120,87,0.42)] dark:from-emerald-400 dark:via-lime-300 dark:to-emerald-500 dark:shadow-[0_0_42px_rgba(163,230,53,0.24),0_16px_36px_-12px_rgba(52,211,153,0.3)] dark:group-hover/avatar:shadow-[0_0_54px_rgba(163,230,53,0.34),0_20px_42px_-12px_rgba(52,211,153,0.38)]">
                          <div className="relative size-full overflow-hidden rounded-full bg-gradient-to-b from-zinc-800 via-zinc-900 to-zinc-950">
                            <Image
                              src="/avatar.png"
                              alt="0xDarkLime 卡通形象"
                              width={400}
                              height={400}
                              priority
                              className="size-full object-cover object-top transition-transform duration-300 ease-out group-hover/avatar:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover/avatar:scale-100"
                            />
                          </div>
                        </div>

                        {/* 右下角叠“在线运维”绿点徽标 */}
                        <span className="absolute right-0 bottom-1.5 z-10 inline-flex items-center gap-1.5 rounded-full border border-zinc-200/90 bg-white/95 px-2.5 py-1 font-mono text-[11px] font-medium text-emerald-700 shadow-md shadow-zinc-900/10 backdrop-blur-sm dark:border-zinc-700/90 dark:bg-zinc-900/95 dark:text-emerald-400 dark:shadow-black/40">
                          <span
                            aria-hidden="true"
                            className="size-2 rounded-full bg-emerald-600 shadow-[0_0_8px_rgba(4,120,87,0.65)] motion-safe:animate-pulse dark:bg-lime-400 dark:shadow-[0_0_8px_rgba(163,230,53,0.75)]"
                          />
                          在线运维
                        </span>
                      </div>

                      <p className="mt-5 font-mono text-base font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                        0xDarkLime
                      </p>
                      <p className="mt-1 text-xs tracking-wide text-zinc-500 dark:text-zinc-400">
                        Tech · Life · Share
                      </p>

                      <div className="mt-3.5 flex flex-wrap justify-center gap-1.5">
                        {rolePills.map((pill) => (
                          <Badge
                            key={pill}
                            variant="secondary"
                            className="font-mono"
                          >
                            {pill}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <dl className="mt-6 space-y-3 border-t border-zinc-100 pt-5 text-xs dark:border-zinc-800/85">
                      <div className="flex items-baseline justify-between gap-4">
                        <dt className="text-zinc-500 dark:text-zinc-400">
                          运行节点
                        </dt>
                        <dd className="font-mono text-zinc-800 dark:text-zinc-200">
                          腾讯云 · 香港 · Ubuntu
                        </dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-4">
                        <dt className="text-zinc-500 dark:text-zinc-400">
                          当前版本
                        </dt>
                        <dd className="font-mono tabular-nums text-zinc-800 dark:text-zinc-200">
                          {latestRelease?.version ?? 'v1.5.0'}
                        </dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-4">
                        <dt className="text-zinc-500 dark:text-zinc-400">
                          最近更新
                        </dt>
                        <dd className="font-mono tabular-nums text-zinc-800 dark:text-zinc-200">
                          {latestEntry?.date}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </aside>
              </AboutHeroReveal>
            </div>
          </section>

          {/* 01 - 05 主章节：通栏大标题 + 幽灵数字，章节间距统一 96px (space-y-24) */}
          <div className="space-y-24 pb-0">
            {/* 01 · 博客定位（内容定位 4 张卡 + 下载策略） */}
            <section id="content-focus">
              <SectionHeading
                index="01"
                title="博客定位"
                subtitle="不追流量密码，只分享踩过坑、验证过的硬核干货。"
              />

              <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:gap-6">
                {contentTopics.map((topic) => {
                  const Icon = topic.icon
                  return (
                    <article
                      key={topic.title}
                      className={interactiveCardClassName}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="inline-flex size-11 items-center justify-center rounded-xl bg-emerald-700/10 text-emerald-700 ring-1 ring-emerald-700/15 transition-colors group-hover:bg-emerald-700/15 dark:bg-emerald-400/10 dark:text-emerald-400 dark:ring-emerald-400/20 dark:group-hover:bg-emerald-400/15">
                          <Icon aria-hidden="true" className="size-5" />
                        </div>
                        <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">
                          {topic.index}
                        </span>
                      </div>
                      <h3 className="mt-5 text-base font-semibold text-zinc-900 dark:text-zinc-100">
                        {topic.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-[1.8] text-zinc-600 dark:text-zinc-400">
                        {topic.detail}
                      </p>
                    </article>
                  )
                })}
              </div>

              <div
                id="download-strategy"
                className="mt-8 rounded-[20px] border border-zinc-200/85 bg-white/75 p-6 sm:p-7 dark:border-zinc-800/90 dark:bg-zinc-900/50"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                    下载策略
                  </h3>
                  <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">
                    / 夸克网盘直链分发
                  </span>
                </div>
                <Alert
                  variant="info"
                  className="mt-4 px-4 py-3 text-sm leading-relaxed"
                >
                  统一通过夸克网盘，无需提取码，本站不托管文件。
                </Alert>
                <p className="mt-4 text-sm leading-[1.85] text-zinc-600 dark:text-zinc-400">
                  文章内的下载块支持多平台、多版本，并按系统自动预选。链接失效欢迎在{' '}
                  <PeekabooLink href="/guestbook">留言墙</PeekabooLink> 反馈。
                </p>
              </div>
            </section>

            {/* 02 · 服务器与部署（服务器选择 + 部署理念） */}
            <section id="server-selection">
              <SectionHeading
                index="02"
                title="服务器与部署"
                subtitle="构建与运行分离，小内存 VPS 也能稳定跑满整套个人服务。"
              />

              <div className="mt-10 space-y-12">
                {/* 服务器选择 */}
                <div className="rounded-[20px] border border-zinc-200/85 bg-white/80 p-6 sm:p-7 dark:border-zinc-800/90 dark:bg-zinc-900/55">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                      服务器选择
                    </h3>
                    <Badge variant="default">腾讯云 · Ubuntu</Badge>
                  </div>
                  <p className="mt-4 max-w-3xl text-[15px] leading-[1.85] text-zinc-600 dark:text-zinc-400">
                    本站运行在{' '}
                    <PeekabooLink
                      href="https://curl.qcloud.com/QUHfIJik"
                      target="_blank"
                    >
                      腾讯云
                    </PeekabooLink>{' '}
                    轻量应用服务器上（香港节点），系统环境为 Ubuntu。
                  </p>

                  <ul className="mt-5 grid gap-3.5 md:grid-cols-3">
                    {serverHighlights.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2.5 text-sm leading-[1.8] text-zinc-700 dark:text-zinc-300"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2.5 size-1.5 shrink-0 rounded-full bg-emerald-700 dark:bg-emerald-400"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    href="/vps"
                    className="group mt-5 inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm font-medium text-emerald-700 underline-offset-4 hover:underline dark:text-emerald-400"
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

                {/* 部署理念与四步流水线 */}
                <div id="deployment-principles">
                  <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                    部署理念
                  </h3>
                  <p className="mt-3.5 max-w-3xl text-[15px] leading-[1.85] text-zinc-600 dark:text-zinc-400">
                    青柠夜栈是我独立维护的个人博客，跑在自有 VPS
                    上（早期基于某个开源方案起步，现已深度定制，原上游不再维护）。部署采用{' '}
                    <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                      Docker 容器化自建
                    </strong>
                    。源码在 GitHub 公开，我会按自建场景持续迭代。
                  </p>

                  {/* 四步部署卡片 */}
                  <ol
                    aria-label="部署步骤"
                    className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
                  >
                    {deploymentSteps.map((item) => (
                      <li
                        key={item.step}
                        className={interactiveCardClassName}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                            STEP {item.step}
                          </span>
                          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                            {item.label}
                          </span>
                        </div>
                        <p className="mt-3.5 text-sm leading-[1.8] text-zinc-700 dark:text-zinc-300">
                          {item.detail}
                        </p>
                      </li>
                    ))}
                  </ol>

                  {/* 三条自建原则 */}
                  <div className="mt-6 grid gap-5 md:grid-cols-3">
                    {deployReasons.map((item) => (
                      <div
                        key={item.title}
                        className="rounded-[20px] border border-zinc-200/80 bg-zinc-50/75 p-6 sm:p-7 dark:border-zinc-800/85 dark:bg-zinc-900/45"
                      >
                        <h4 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                          {item.title}
                        </h4>
                        <p className="mt-2.5 text-sm leading-[1.8] text-zinc-600 dark:text-zinc-400">
                          {item.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* 03 · 技术栈与在用服务（8 张卡） */}
            <section id="tech-stack">
              <SectionHeading
                index="03"
                title="技术栈与在用服务"
                subtitle="构建与运行分离，小内存 VPS 也能稳定承载完整博客服务。"
              />

              <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {techStack.map((item) => {
                  const Icon = item.icon
                  return (
                    <li
                      key={item.name}
                      className={`${interactiveCardClassName} flex flex-col`}
                    >
                      <div className="inline-flex size-10 items-center justify-center rounded-xl bg-emerald-700/10 text-emerald-700 ring-1 ring-emerald-700/15 transition-colors group-hover:bg-emerald-700/15 dark:bg-emerald-400/10 dark:text-emerald-400 dark:ring-emerald-400/20 dark:group-hover:bg-emerald-400/15">
                        <Icon aria-hidden="true" className="size-5" />
                      </div>
                      <span className="mt-5 font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {item.name}
                      </span>
                      <span className="mt-2 text-sm leading-[1.75] text-zinc-600 dark:text-zinc-400">
                        {item.role}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </section>

            {/* 04 · 更新记录 */}
            <section id="changelog">
              <SectionHeading
                index="04"
                title="更新记录"
                subtitle="运维与站点大事记——不记流水账，只记值得回看的节点。"
              />

              <div className="mt-10">
                <AboutChangelogTimeline entries={changelog} />
              </div>
            </section>

            {/* 05 · 联系与互动：左 2/3（邮箱大卡 + 4 条 72px 列表）+ 右 1/3（顶底拉齐垂直居中二维码卡） */}
            <section id="contact">
              <SectionHeading
                index="05"
                title="联系与互动"
                subtitle="欢迎交流技术折腾、反馈链接问题，或提交友情链接申请。"
              />

              <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch">
                {/* 移动端排第 1，桌面端在右列占 1/3 并与左列顶底拉齐 */}
                <aside
                  aria-label="微信公众号订阅"
                  className="order-1 flex flex-col items-center justify-center rounded-[20px] border border-zinc-200/85 bg-white/85 px-6 py-8 text-center shadow-[0_2px_12px_-4px_rgba(9,9,11,0.04)] transition-colors duration-200 hover:border-emerald-700/35 lg:order-2 lg:col-span-1 dark:border-zinc-800/90 dark:bg-zinc-900/60 dark:shadow-none dark:hover:border-emerald-400/35"
                >
                  <div className="flex flex-col items-center">
                    <div className="w-fit shrink-0 rounded-2xl bg-white p-2.5 shadow-xs ring-1 ring-zinc-900/5 dark:bg-white/95 dark:shadow-none dark:ring-white/15">
                      <Image
                        src="/wechat-qrcode.png"
                        alt="青柠夜栈 微信公众号二维码"
                        width={200}
                        height={200}
                        className="block aspect-square size-[200px] shrink-0 rounded-xl object-contain"
                        priority
                      />
                    </div>
                    <p className="mt-5 max-w-[240px] text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                      微信扫一扫即可关注，获取技术折腾与运维笔记更新。
                    </p>
                    <p className="mt-2 font-mono text-xs tracking-wide text-zinc-500 dark:text-zinc-400">
                      Tech · Life · Share
                    </p>
                  </div>
                </aside>

                {/* 移动端排第 2（先邮箱大卡，再 4 条列表行），桌面端在左列占 2/3 */}
                <div className="order-2 flex min-w-0 flex-col gap-5 lg:order-1 lg:col-span-2">
                  {/* 邮箱大卡 */}
                  <div className="flex flex-col gap-4 rounded-[20px] border border-zinc-200/85 bg-white/85 p-6 shadow-[0_2px_12px_-4px_rgba(9,9,11,0.04)] transition-colors duration-200 hover:border-emerald-700/35 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800/90 dark:bg-zinc-900/60 dark:shadow-none dark:hover:border-emerald-400/35">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        <Mail
                          aria-hidden="true"
                          className="size-4 text-emerald-700 dark:text-emerald-400"
                        />
                        电子邮箱
                      </div>
                      <p className="mt-1.5 break-all font-mono text-xl font-bold tracking-tight text-zinc-900 sm:text-2xl dark:text-zinc-100">
                        hi@reidliao.dev
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                      <CopyEmailButton email="hi@reidliao.dev" />
                      <a
                        href="mailto:hi@reidliao.dev"
                        className="inline-flex min-h-9 items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-emerald-700 dark:text-zinc-400 dark:hover:bg-zinc-800/80 dark:hover:text-emerald-400"
                      >
                        发送邮件
                        <ArrowUpRight aria-hidden="true" className="size-3.5" />
                      </a>
                    </div>
                  </div>

                  {/* 4 条统一 72px 分隔线列表行 */}
                  <nav
                    aria-label="站内互动与服务入口"
                    className="overflow-hidden rounded-[20px] border border-zinc-200/85 bg-white/85 shadow-[0_2px_12px_-4px_rgba(9,9,11,0.04)] transition-colors duration-200 hover:border-emerald-700/35 dark:border-zinc-800/90 dark:bg-zinc-900/60 dark:shadow-none dark:hover:border-emerald-400/35"
                  >
                    <ul className="divide-y divide-zinc-200/80 dark:divide-zinc-800/85">
                      {contactLinks.map((item) => {
                        const Icon = item.icon
                        return (
                          <li key={item.href}>
                            <Link
                              href={item.href}
                              className="group flex min-h-[72px] items-center justify-between gap-4 px-5 py-3 transition-colors duration-150 hover:bg-zinc-50/90 sm:h-[72px] sm:px-6 dark:hover:bg-zinc-800/45"
                            >
                              <div className="flex min-w-0 items-center gap-4">
                                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-zinc-100/90 text-emerald-700 ring-1 ring-zinc-200/80 transition-colors group-hover:bg-emerald-700/10 group-hover:ring-emerald-700/20 dark:bg-zinc-800/80 dark:text-emerald-400 dark:ring-zinc-700/80 dark:group-hover:bg-emerald-400/10 dark:group-hover:ring-emerald-400/25">
                                  <Icon aria-hidden="true" className="size-4" />
                                </span>
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-semibold text-zinc-900 transition-colors group-hover:text-emerald-700 dark:text-zinc-100 dark:group-hover:text-emerald-400">
                                    {item.title}
                                  </p>
                                  <p className="mt-0.5 leading-snug text-xs text-zinc-500 sm:truncate dark:text-zinc-400">
                                    {item.detail}
                                  </p>
                                </div>
                              </div>
                              <span
                                aria-hidden="true"
                                className="shrink-0 text-sm text-zinc-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-emerald-700 dark:group-hover:text-emerald-400"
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
              </div>
            </section>
          </div>
        </div>
      </div>
    </Container.Outer>
  )
}

export const revalidate = 60
