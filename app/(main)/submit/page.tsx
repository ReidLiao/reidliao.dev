import { Mail, MessageCircle } from 'lucide-react'
import { type Metadata } from 'next'
import Link from 'next/link'

import { ArticleShare } from '~/components/ArticleShare'
import { BreadcrumbJsonLd } from '~/components/BreadcrumbJsonLd'
import { Alert } from '~/components/shadcn/alert'
import { Badge } from '~/components/shadcn/badge'
import { buttonVariants } from '~/components/shadcn/button'
import { Card, CardDescription } from '~/components/shadcn/card'
import { Separator } from '~/components/shadcn/separator'
import { buttonBaseStyles } from '~/components/ui/buttonStyles'
import { Container } from '~/components/ui/Container'
import { PageHeader, pageHeaderContainerClassName } from '~/components/ui/PageHeader'
import { env } from '~/env.mjs'
import { pageMetadata } from '~/lib/page-metadata'
import { cn } from '~/lib/utils'

import { SubmitRecommendationForm } from './SubmitRecommendationForm'

export const metadata = {
  title: '投稿推荐',
  description:
    '推荐你亲自用过的软件或资源。我会先体验和核实，通常在 7 个工作日内处理；合适的内容可能写成文章或收录进机房页。邮箱仅用于核实或通知，不会公开。',
  ...pageMetadata('/submit'),
  openGraph: {
    ...pageMetadata('/submit').openGraph,
    title: '投稿推荐',
    description:
      '推荐你亲自用过的软件或资源。我会先体验和核实，通常在 7 个工作日内处理；合适的内容可能写成文章或收录进机房页。邮箱仅用于核实或通知，不会公开。',
  },
  twitter: {
    title: '投稿推荐',
    description:
      '推荐你亲自用过的软件或资源。我会先体验和核实，通常在 7 个工作日内处理；合适的内容可能写成文章或收录进机房页。邮箱仅用于核实或通知，不会公开。',
    card: 'summary_large_image',
  },
} satisfies Metadata

export default function SubmitPage() {
  const contactLinkClassName = cn(buttonBaseStyles, buttonVariants.ghost, 'min-h-11 min-w-11 px-2')

  return (
    <Container className={pageHeaderContainerClassName}>
      <BreadcrumbJsonLd
        items={[
          { name: '首页', path: '/' },
          { name: '投稿推荐', path: '/submit' },
        ]}
      />
      <ArticleShare
        label="分享页面"
        title="投稿推荐"
        description={metadata.description}
        url={new URL('/submit', env.NEXT_PUBLIC_SITE_URL).href}
      />
      <PageHeader
        title="投稿推荐"
        description="推荐你实际用过的软件或资源，我会先体验和核实，再决定是否收录。"
      />
      <div className="mt-10 grid gap-6 lg:grid-cols-3 lg:items-start">
        <div className="lg:col-span-2">
          <SubmitRecommendationForm />
        </div>
        <aside className="space-y-4" aria-label="投稿说明与联系信息">
          <Card as="section" className="p-5 [&>hr]:my-4">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              投稿规则与处理
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-zinc-600 marker:text-zinc-400 dark:text-zinc-400">
              <li>只推荐你实际用过的软件或资源。</li>
              <li>软件免费优先，资源只收录正版、自制或明确公开授权的。</li>
              <li>链接请优先给官网。</li>
            </ul>
            <Separator />
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-medium">处理流程</h3>
              <Badge variant="secondary">通常 7 个工作日内</Badge>
            </div>
            <CardDescription className="mt-2 leading-relaxed">
              提交后我会先体验和核实，合适的会写成文章或收录进机房页。
            </CardDescription>
          </Card>
          <Card as="section" className="p-5">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">隐私与联系</h2>
            <CardDescription className="mt-3 leading-relaxed">推荐内容可能经编辑后署名收录。</CardDescription>
            <Alert variant="info" className="mt-3 px-3 py-2 text-sm leading-relaxed">
              邮箱选填，仅用于核实或通知，不会公开。
            </Alert>
            <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
              <a
                href="mailto:hi@reidliao.dev"
                className={contactLinkClassName}
              >
                <Mail aria-hidden="true" className="size-4 shrink-0" />
                发送邮件
              </a>
              <Link
                href="/guestbook"
                className={contactLinkClassName}
              >
                <MessageCircle aria-hidden="true" className="size-4 shrink-0" />
                留言墙
              </Link>
            </div>
          </Card>
        </aside>
      </div>
    </Container>
  )
}
