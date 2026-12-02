import { Link2 } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'

import { BreadcrumbJsonLd } from '~/components/BreadcrumbJsonLd'
import { Alert } from '~/components/shadcn/alert'
import { Badge } from '~/components/shadcn/badge'
import { Card } from '~/components/shadcn/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '~/components/shadcn/empty'
import { Separator } from '~/components/shadcn/separator'
import { Container } from '~/components/ui/Container'
import { url } from '~/lib'
import { pageMetadata } from '~/lib/page-metadata'
import { getApprovedFriendLinks } from '~/sanity/queries'

import { FriendLinkApplicationForm } from './FriendLinkApplicationForm'

const title = '友情链接'
const description =
  '这里收录经站长审核通过的个人博客与技术站。你可以浏览已审核名单，或提交站名、链接、简介和联系邮箱申请；邮箱仅用于核实或回复，不会公开。'

export const metadata = {
  title,
  description,
  ...pageMetadata('/links'),
  openGraph: {
    ...pageMetadata('/links').openGraph,
    title,
    description,
    images: [{ url: url('/opengraph-image.png').href }],
  },
  twitter: {
    title,
    description,
    card: 'summary_large_image',
    images: [url('/twitter-image.png').href],
  },
} satisfies Metadata

export default async function FriendLinksPage() {
  const friendLinks = await getApprovedFriendLinks().catch((error) => {
    console.error('[Sanity friend links]', error)
    return null
  })

  return (
    <Container className="mt-16 sm:mt-32">
      <BreadcrumbJsonLd
        items={[
          { name: '首页', path: '/' },
          { name: title, path: '/links' },
        ]}
      />
      <header className="max-w-2xl">
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-5xl">友情链接</h1>
        <p className="mt-4 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
          收录认真维护的个人博客与技术站。
        </p>
      </header>

      <div className="mt-10 grid items-start gap-4 lg:grid-cols-2 lg:gap-6">
        <Card as="section" aria-labelledby="friend-link-application-heading" className="p-5 sm:p-6">
          <h2 id="friend-link-application-heading" className="text-base font-semibold text-zinc-900 dark:text-zinc-100">申请友链</h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">申请经站长审核通过后展示。</p>
          <div className="mt-4">
            <FriendLinkApplicationForm />
          </div>
        </Card>

        <Separator className="my-0 lg:hidden" />

        <Card as="section" aria-labelledby="friend-link-guidelines-heading" className="p-5 sm:p-6">
          <Separator orientation="vertical" className="absolute inset-y-0 -left-3 hidden -translate-x-1/2 lg:block" />
          <h2 id="friend-link-guidelines-heading" className="text-base font-semibold text-zinc-900 dark:text-zinc-100">申请条件</h2>
          <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-relaxed text-zinc-600 marker:text-zinc-400 dark:text-zinc-400">
            <li>个人博客或技术站</li>
            <li>有原创内容</li>
            <li>近 3 个月有更新</li>
            <li>网站可以正常访问</li>
            <li>需要添加本站链接</li>
            <li>内容合法，非纯营销或采集站</li>
          </ul>
        </Card>
      </div>

      <Card as="section" aria-labelledby="approved-friend-links-heading" className="mt-8 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="approved-friend-links-heading" className="text-base font-semibold text-zinc-900 dark:text-zinc-100">已审核名单</h2>
          {friendLinks !== null ? (
            <Badge variant="secondary">{friendLinks.length} 个站点</Badge>
          ) : null}
        </div>
        {friendLinks === null ? (
          <Alert variant="error" className="mt-3 px-3 py-2 text-sm">
            友链名单暂时无法加载，请稍后再试
          </Alert>
        ) : friendLinks.length > 0 ? (
          <ul className="mt-2 divide-y divide-zinc-200 dark:divide-zinc-800">
            {friendLinks.map((friend) => (
              <li key={friend._id}>
                <a href={friend.url} target="_blank" rel="noopener noreferrer" className="group flex items-start gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                  {friend.avatar?.asset?.url ? (
                    <Image src={friend.avatar.asset.url} alt="" width={44} height={44} unoptimized className="h-11 w-11 shrink-0 rounded-xl object-cover" />
                  ) : (
                    <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 font-semibold text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-400">{friend.siteName.slice(0, 1)}</span>
                  )}
                  <span className="min-w-0 flex-1 wrap-anywhere">
                    <span className="block text-sm font-semibold text-zinc-900 group-hover:text-emerald-700 dark:text-zinc-100 dark:group-hover:text-emerald-400">{friend.siteName}</span>
                    <span className="mt-1 block text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">{friend.description}</span>
                    <span className="sr-only">（新窗口打开）</span>
                  </span>
                  <span aria-hidden="true" className="ml-auto shrink-0 text-zinc-400">↗</span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <Empty className="mt-4 border border-zinc-200 dark:border-zinc-700">
            <EmptyHeader>
              <EmptyMedia><Link2 aria-hidden="true" className="size-5" /></EmptyMedia>
              <EmptyTitle>暂无已审核友链。</EmptyTitle>
              <EmptyDescription>申请通过审核后，站点会显示在这里。</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </Card>

    </Container>
  )
}
