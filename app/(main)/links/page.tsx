import {
  AlertCircle,
  ArrowDown,
  ArrowUpRight,
  Link2,
  Mail,
  MessageSquare,
} from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'

import { ArticleShare } from '~/components/ArticleShare'
import { BreadcrumbJsonLd } from '~/components/BreadcrumbJsonLd'
import { Alert } from '~/components/shadcn/alert'
import { Badge } from '~/components/shadcn/badge'
import { Button } from '~/components/shadcn/button'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '~/components/shadcn/empty'
import { Separator } from '~/components/shadcn/separator'
import { Container } from '~/components/ui/Container'
import {
  PageHeader,
  pageHeaderContainerClassName,
} from '~/components/ui/PageHeader'
import { env } from '~/env.mjs'
import { cdnImageSrc } from '~/lib/cdn-image'
import { pageMetadata } from '~/lib/page-metadata'
import { seo } from '~/lib/seo'
import { cn } from '~/lib/utils'
import { urlForImage } from '~/sanity/lib/image'
import { type FriendLink, getApprovedFriendLinks } from '~/sanity/queries'

import { FriendLinkApplicationForm } from './FriendLinkApplicationForm'
import { FriendLinkAvatar } from './FriendLinkAvatar'
import { SiteExchangeInfo } from './SiteExchangeInfo'

const title = '友情链接'
const description =
  '这里收录经站长审核通过的个人博客与技术站。你可以浏览已审核名单，参考本站互换信息，或提交站名、链接、简介和联系邮箱申请互链；邮箱仅用于核实或回复，不会公开。'

const applicationRules = [
  '个人博客或技术站，以原创内容为主，非纯营销或采集站。',
  '网站可以正常稳定访问，且近 3 个月内保持更新。',
  '请先在贵站添加本站友链，再提交下方互链申请。',
  '内容合法合规；审核通过后会展示在本页「已审核名单」。',
] as const

const siteExchangeInfo = {
  name: '青柠夜栈',
  url: 'https://reidliao.dev',
  avatar: 'https://reidliao.dev/avatar.png',
  description: seo.description,
} as const

export const metadata = {
  title,
  description,
  ...pageMetadata('/links'),
  openGraph: {
    ...pageMetadata('/links').openGraph,
    title,
    description,
  },
  twitter: {
    title,
    description,
    card: 'summary_large_image',
  },
} satisfies Metadata

function Highlight({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
      {children}
    </span>
  )
}

function resolveFriendAvatarSrc(avatar: FriendLink['avatar']): string | null {
  if (!avatar) return null
  if (avatar.asset?._id) {
    try {
      const rawUrl = urlForImage(avatar)
        .width(96)
        .height(96)
        .fit('crop')
        .auto('format')
        .quality(80)
        .url()
      if (rawUrl) {
        return cdnImageSrc(rawUrl, { width: 96, maxWidth: 96, quality: 80 })
      }
    } catch {
      // Fall back to direct asset URL proxy below
    }
  }
  return avatar.asset?.url
    ? cdnImageSrc(avatar.asset.url, { width: 96, maxWidth: 96, quality: 80 })
    : null
}

function getDisplayHost(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./i, '')
  } catch {
    return rawUrl
  }
}

export default async function FriendLinksPage() {
  const friendLinks: FriendLink[] | null = await getApprovedFriendLinks().catch(
    (error) => {
      console.error('[Sanity friend links]', error)
      return null
    }
  )

  const approvedCount = friendLinks?.length ?? 0
  const contactActionClassName =
    'group inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50/70 px-3.5 py-2 text-sm font-medium text-zinc-700 transition-colors hover:border-emerald-700/45 hover:bg-emerald-700/5 hover:text-emerald-700 sm:min-h-10 dark:border-zinc-700/80 dark:bg-zinc-800/40 dark:text-zinc-200 dark:hover:border-emerald-400/45 dark:hover:bg-emerald-400/10 dark:hover:text-emerald-400'

  return (
    <Container className={cn(pageHeaderContainerClassName, 'pb-20 sm:pb-0')}>
      <BreadcrumbJsonLd
        items={[
          { name: '首页', path: '/' },
          { name: title, path: '/links' },
        ]}
      />
      <ArticleShare
        label="分享页面"
        title={title}
        description={description}
        url={new URL('/links', env.NEXT_PUBLIC_SITE_URL).href}
      />
      <PageHeader
        title={title}
        className="max-w-3xl"
        titleAccessory={
          <Badge variant="default" className="gap-1.5 font-sans tabular-nums">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-current"
            />
            {approvedCount > 0 ? `已收录 ${approvedCount} 个站点` : '开放互链申请'}
          </Badge>
        }
        description={
          <>
            这里收录认真维护、持续写作的
            <Highlight>个人博客与技术站</Highlight>
            ；欢迎浏览同行站点，也欢迎先挂上本站链接后在下方提交
            <Highlight>互链申请</Highlight>。
          </>
        }
      />

      {/* 上半区：已审核名单（页面第一主角） */}
      <section
        id="approved-friend-links"
        aria-labelledby="approved-friend-links-heading"
        className="mt-6 scroll-mt-24 sm:mt-8 sm:scroll-mt-28"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2
              id="approved-friend-links-heading"
              className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
            >
              已审核名单
            </h2>
            {friendLinks !== null ? (
              <Badge variant="secondary" className="font-sans tabular-nums">
                {friendLinks.length} 个站点
              </Badge>
            ) : null}
          </div>

          <a
            href="#apply"
            className="group -my-1 inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-emerald-700 transition-colors hover:text-emerald-800 sm:min-h-9 dark:text-emerald-400 dark:hover:text-emerald-300"
          >
            <span>申请友链</span>
            <ArrowDown
              aria-hidden="true"
              className="size-4 transition-transform group-hover:translate-y-0.5 motion-reduce:transform-none"
            />
          </a>
        </div>

        {friendLinks === null ? (
          <Alert
            role="alert"
            variant="error"
            className="mt-4 flex items-start gap-2.5 px-4 py-3 text-sm leading-relaxed"
          >
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-rose-700 dark:text-rose-300"
            />
            <p>友链名单暂时无法加载，请稍后刷新页面重试。</p>
          </Alert>
        ) : friendLinks.length > 0 ? (
          <ul
            className={cn(
              'mt-4 grid gap-4',
              friendLinks.length <= 2
                ? 'sm:grid-cols-2'
                : 'sm:grid-cols-2 lg:grid-cols-3'
            )}
          >
            {friendLinks.map((friend) => {
              const avatarSrc = resolveFriendAvatarSrc(friend.avatar)
              const host = getDisplayHost(friend.url)
              return (
                <li key={friend._id} className="min-w-0">
                  <a
                    href={friend.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex h-full min-h-[108px] touch-manipulation flex-col rounded-2xl border border-zinc-200/90 bg-white/85 p-4 transition-colors hover:border-emerald-700/45 hover:bg-white dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-emerald-400/45 dark:hover:bg-zinc-900/90"
                  >
                    <div className="flex items-center gap-3">
                      <FriendLinkAvatar
                        src={avatarSrc}
                        siteName={friend.siteName}
                      />
                      <div className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-zinc-900 transition-colors group-hover:text-emerald-700 dark:text-zinc-100 dark:group-hover:text-emerald-400">
                          {friend.siteName}
                        </span>
                        <span
                          translate="no"
                          className="mt-0.5 block truncate font-mono text-xs text-zinc-500 dark:text-zinc-400"
                        >
                          {host}
                        </span>
                      </div>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="size-4 shrink-0 text-zinc-400 transition-[color,transform] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-emerald-700 motion-reduce:transform-none dark:text-zinc-500 dark:group-hover:text-emerald-400"
                      />
                    </div>
                    <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-zinc-600 wrap-anywhere dark:text-zinc-400">
                      {friend.description}
                    </p>
                    <span className="sr-only">（新窗口打开）</span>
                  </a>
                </li>
              )
            })}
          </ul>
        ) : (
          <Empty className="mt-4 rounded-2xl border border-dashed border-zinc-200 bg-white/85 py-10 dark:border-zinc-800 dark:bg-zinc-900/60">
            <EmptyHeader>
              <EmptyMedia>
                <Link2 aria-hidden="true" className="size-5" />
              </EmptyMedia>
              <EmptyTitle>暂无已审核友链</EmptyTitle>
              <EmptyDescription>
                欢迎长期维护的中文个人博客与技术站互换友链，审核通过后会展示在这里。
              </EmptyDescription>
            </EmptyHeader>
            <Button
              asChild
              variant="download"
              className="min-h-11 touch-manipulation rounded-xl px-5"
            >
              <a href="#apply">提交友链申请</a>
            </Button>
          </Empty>
        )}
      </section>

      {/* 下半区：申请友链与本站互换工作区 */}
      <div
        id="apply"
        className="mt-10 scroll-mt-24 grid gap-6 sm:mt-12 sm:scroll-mt-28 lg:grid-cols-[minmax(0,1.6fr)_minmax(18rem,1fr)] lg:items-start lg:gap-8"
      >
        {/* 移动端前置紧凑规则条：填表前看清申请门槛并可直达本站互换信息 */}
        <section
          aria-labelledby="mobile-friend-link-rules-heading"
          className="rounded-2xl border border-zinc-200 bg-white/85 px-4 py-3.5 lg:hidden dark:border-zinc-800 dark:bg-zinc-900/60"
        >
          <div className="flex items-center justify-between gap-3">
            <h2
              id="mobile-friend-link-rules-heading"
              className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
            >
              申请前看一眼
            </h2>
            <a
              href="#site-info"
              className="group -my-2 inline-flex min-h-11 touch-manipulation items-center gap-1 text-xs font-medium text-emerald-700 transition-colors hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
            >
              <span>本站互换信息</span>
              <ArrowDown
                aria-hidden="true"
                className="size-3.5 transition-transform group-hover:translate-y-0.5 motion-reduce:transform-none"
              />
            </a>
          </div>
          <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            {applicationRules.map((rule) => (
              <li key={rule} className="flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className="mt-1.5 size-1.5 shrink-0 rounded-full bg-emerald-700 dark:bg-emerald-400"
                />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </section>

        <div className="min-w-0 lg:sticky lg:top-24">
          <FriendLinkApplicationForm />
        </div>

        {/* 桌面端单张蓝图参考卡；移动端隐藏重复规则，保留本站互换信息与变更联系 */}
        <aside
          aria-label="申请条件与本站互换信息"
          className="min-w-0 lg:sticky lg:top-24"
        >
          <div className="rounded-2xl border border-zinc-200 bg-white/85 p-5 dark:border-zinc-800 dark:bg-zinc-900/60">
            <section
              aria-labelledby="desktop-friend-link-rules-heading"
              className="hidden lg:block"
            >
              <h2
                id="desktop-friend-link-rules-heading"
                className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
              >
                申请条件
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {applicationRules.map((rule) => (
                  <li key={rule} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 size-1.5 shrink-0 rounded-full bg-emerald-700 dark:bg-emerald-400"
                    />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
              <Separator className="my-4" />
            </section>

            <section
              id="site-info"
              aria-labelledby="site-exchange-info-heading"
              className="scroll-mt-24 sm:scroll-mt-28"
            >
              <h2
                id="site-exchange-info-heading"
                className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
              >
                本站互换信息
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                添加本站友链时可直接复制以下信息，点击单行或底部按钮即可复制到剪贴板。
              </p>
              <SiteExchangeInfo siteInfo={siteExchangeInfo} />
            </section>

            <Separator className="my-4" />

            <section aria-labelledby="friend-link-maintenance-heading">
              <h2
                id="friend-link-maintenance-heading"
                className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
              >
                审核与变更说明
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-pretty text-zinc-600 dark:text-zinc-400">
                审核通过时站长会手动抓取站点图标并收录至本页名单。如果已收录站点更换了域名、简介或头像，欢迎发邮件或到留言墙告知更新。
              </p>
              <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                <a
                  href="mailto:hi@reidliao.dev"
                  className={contactActionClassName}
                >
                  <Mail aria-hidden="true" className="size-4 shrink-0" />
                  <span>发送邮件</span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-3.5 shrink-0 opacity-70"
                  />
                </a>
                <Link href="/guestbook" className={contactActionClassName}>
                  <MessageSquare
                    aria-hidden="true"
                    className="size-4 shrink-0"
                  />
                  <span>留言墙</span>
                </Link>
              </div>
            </section>
          </div>
        </aside>
      </div>
    </Container>
  )
}
