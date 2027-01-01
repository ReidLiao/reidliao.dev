import { ArrowUpRight, Mail, MessageSquare } from 'lucide-react'
import { type Metadata } from 'next'
import Link from 'next/link'

import { ArticleShare } from '~/components/ArticleShare'
import { BreadcrumbJsonLd } from '~/components/BreadcrumbJsonLd'
import { Badge } from '~/components/shadcn/badge'
import { Separator } from '~/components/shadcn/separator'
import { Container } from '~/components/ui/Container'
import {
  PageHeader,
  pageHeaderContainerClassName,
} from '~/components/ui/PageHeader'
import { env } from '~/env.mjs'
import { pageMetadata } from '~/lib/page-metadata'
import { cn } from '~/lib/utils'

import { SubmitRecommendationForm } from './SubmitRecommendationForm'

const title = '投稿推荐'
const description =
  '推荐你亲自用过的软件或资源。我会先体验和核实，通常在 7 个工作日内处理；合适的内容会写成文章或收录进资源页。邮箱仅用于核实或通知，不会公开。'

const submissionRules = [
  '只推荐你亲自用过的软件或资源。',
  '软件免费优先；资源仅收录正版、自制或明确公开授权的内容。',
  '链接请优先提供官网或官方开源仓库。',
] as const

export const metadata = {
  title,
  description,
  ...pageMetadata('/submit'),
  openGraph: {
    ...pageMetadata('/submit').openGraph,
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

const inlineLinkClassName =
  'font-medium text-emerald-700 underline decoration-emerald-700/40 underline-offset-4 transition-colors hover:text-emerald-800 hover:decoration-emerald-800 dark:text-emerald-400 dark:decoration-emerald-400/40 dark:hover:text-emerald-300'

export default function SubmitPage() {
  const contactActionClassName =
    'group inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50/70 px-3.5 py-2 text-sm font-medium text-zinc-700 transition-colors hover:border-emerald-700/45 hover:bg-emerald-700/5 hover:text-emerald-700 sm:min-h-10 dark:border-zinc-700/80 dark:bg-zinc-800/40 dark:text-zinc-200 dark:hover:border-emerald-400/45 dark:hover:bg-emerald-400/10 dark:hover:text-emerald-400'

  return (
    <Container className={cn(pageHeaderContainerClassName, 'pb-20 sm:pb-0')}>
      <BreadcrumbJsonLd
        items={[
          { name: '首页', path: '/' },
          { name: title, path: '/submit' },
        ]}
      />
      <ArticleShare
        label="分享页面"
        title={title}
        description={description}
        url={new URL('/submit', env.NEXT_PUBLIC_SITE_URL).href}
      />
      <PageHeader
        title={title}
        className="max-w-3xl"
        titleAccessory={
          <Badge variant="default" className="gap-1.5 font-sans">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-current"
            />
            通常 7 个工作日内核实
          </Badge>
        }
        description={
          <>
            推荐你<Highlight>亲自用过</Highlight>
            的软件或资源，我会先体验核实；合适的内容会
            <Highlight>写成文章</Highlight>或收录进{' '}
            <Link href="/resources" className={inlineLinkClassName}>
              资源页
            </Link>
            。
          </>
        }
      />

      <div className="mt-6 grid gap-6 sm:mt-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(18rem,1fr)] lg:items-start lg:gap-8">
        {/* 移动端顶部紧凑规则条：填表前即可看清门槛与收录去向 */}
        <section
          aria-labelledby="mobile-submit-rules-heading"
          className="rounded-2xl border border-zinc-200 bg-white/85 px-4 py-3.5 lg:hidden dark:border-zinc-800 dark:bg-zinc-900/60"
        >
          <div className="flex items-center justify-between gap-3">
            <h2
              id="mobile-submit-rules-heading"
              className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
            >
              投稿前看一眼
            </h2>
            <Link
              href="/resources"
              className="group -my-2 inline-flex min-h-11 touch-manipulation items-center gap-1 text-xs font-medium text-emerald-700 transition-colors hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
            >
              <span>参考资源页</span>
              <span
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none"
              >
                →
              </span>
            </Link>
          </div>
          <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            {submissionRules.map((rule) => (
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

        <div className="min-w-0">
          <SubmitRecommendationForm />
        </div>

        {/* 桌面端合并为单张 sticky 蓝图卡；移动端隐藏重复规则，仅保留去向与联系 */}
        <aside
          aria-label="投稿规则与联系信息"
          className="min-w-0 lg:sticky lg:top-24"
        >
          <section className="rounded-2xl border border-zinc-200 bg-white/85 p-5 dark:border-zinc-800 dark:bg-zinc-900/60">
            <div className="hidden lg:block">
              <h2 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                投稿规则与处理
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {submissionRules.map((rule) => (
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
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold tracking-tight text-zinc-900 lg:hidden dark:text-zinc-100">
                  处理说明与联系
                </h2>
                <h3 className="hidden text-sm font-semibold text-zinc-900 lg:block dark:text-zinc-100">
                  处理与收录去向
                </h3>
                <Badge variant="secondary" className="font-sans">
                  通常 7 个工作日内
                </Badge>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-pretty text-zinc-600 dark:text-zinc-400">
                提交后我会先亲自体验核实，合适的内容会写成文章或收录进{' '}
                <Link href="/resources" className={inlineLinkClassName}>
                  资源页
                </Link>
                ，并可能经编辑后署名发布。
              </p>
            </div>

            <Separator className="my-4" />

            <div>
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                其他联系方式
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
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
                  <MessageSquare aria-hidden="true" className="size-4 shrink-0" />
                  <span>留言墙</span>
                </Link>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </Container>
  )
}
