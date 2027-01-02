import { ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'

import {
  CloudIcon,
  HomeIcon,
  Layers3Icon,
  ScriptIcon,
  UsersIcon,
} from '~/assets'
import { Button } from '~/components/shadcn/button'
import { cn } from '~/lib/utils'

export const notFoundMetadata: Metadata = {
  title: '404 页面未找到',
  description:
    '当前访问的页面不存在或已迁移，可返回青柠夜栈首页或前往近期写作、资源、机房与留言墙。',
  robots: {
    index: false,
    follow: true,
    googleBot: {
      index: false,
      follow: true,
    },
  },
  alternates: {
    canonical: null,
    types: {
      'application/rss+xml': [{ url: '/feed.xml', title: 'RSS 订阅' }],
    },
  },
}

const quickEntries = [
  {
    href: '/blog',
    title: '近期写作',
    path: '/blog',
    description: '浏览技术文章与关键词搜索',
    icon: ScriptIcon,
  },
  {
    href: '/resources',
    title: '资源',
    path: '/resources',
    description: '软件工具与网盘下载索引',
    icon: Layers3Icon,
  },
  {
    href: '/vps',
    title: '机房',
    path: '/vps',
    description: '自用云服务器与线路实测',
    icon: CloudIcon,
  },
  {
    href: '/guestbook',
    title: '留言墙',
    path: '/guestbook',
    description: '交流想法或反馈失效链接',
    icon: UsersIcon,
  },
] as const

export function NotFoundView({ className }: { className?: string }) {
  return (
    <section
      data-not-found-view
      aria-labelledby="not-found-heading"
      className={cn(
        'mx-auto w-full max-w-2xl rounded-2xl border border-zinc-300/80 bg-white/95 dark:border-zinc-800 dark:bg-zinc-900/80',
        className
      )}
    >
      <div className="flex items-center justify-between gap-4 rounded-t-[15px] border-b border-zinc-200/90 bg-zinc-50/80 px-5 py-3 dark:border-zinc-800 dark:bg-zinc-950/50 sm:px-8">
        <p className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-wider text-emerald-700 tabular-nums dark:text-emerald-400">
          <span
            aria-hidden="true"
            className="size-1.5 shrink-0 rounded-full bg-emerald-700 dark:bg-emerald-400"
          />
          <span translate="no">HTTP 404 · NOT FOUND</span>
        </p>
        <span
          translate="no"
          className="font-mono text-xs text-zinc-600 dark:text-zinc-400"
        >
          reidliao.dev
        </span>
      </div>

      <div className="px-5 py-7 sm:px-8 sm:py-9">
        <p
          aria-hidden="true"
          translate="no"
          className="font-mono text-5xl font-bold leading-none tracking-tight text-zinc-900 tabular-nums dark:text-zinc-100 sm:text-6xl"
        >
          404
        </p>
        <h1
          id="not-found-heading"
          className="mt-4 text-balance text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-3xl"
        >
          页面不存在或已迁移
        </h1>
        <p className="mt-3 max-w-xl text-pretty text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-base">
          链接可能有误，也可能是文章已经下线或更换了路径。可以先去近期写作搜索关键词，或从下方常用入口继续；如果是站内链接失效，欢迎在留言墙告诉我。
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Button
            asChild
            variant="download"
            size="auto"
            className="min-h-11 touch-manipulation px-5 py-2.5"
          >
            <Link href="/">
              <HomeIcon aria-hidden="true" className="size-4 shrink-0" />
              返回首页
            </Link>
          </Button>
        </div>
      </div>

      <div className="border-t border-zinc-200/90 bg-zinc-50/60 px-5 py-2.5 dark:border-zinc-800 dark:bg-zinc-950/35 sm:px-8">
        <h2
          id="not-found-entries-heading"
          className="font-mono text-xs font-medium text-zinc-600 dark:text-zinc-400"
        >
          常用入口
        </h2>
      </div>

      <nav aria-labelledby="not-found-entries-heading">
        <ul className="grid grid-cols-1 gap-px rounded-b-[15px] border-t border-zinc-200/90 bg-zinc-200/90 dark:border-zinc-800 dark:bg-zinc-800 sm:grid-cols-2">
          {quickEntries.map((entry, index) => {
            const Icon = entry.icon
            const cornerClass =
              index === 2
                ? 'sm:rounded-bl-[15px]'
                : index === 3
                  ? 'rounded-b-[15px] sm:rounded-bl-none sm:rounded-br-[15px]'
                  : ''

            return (
              <li key={entry.href} className="flex">
                <Link
                  href={entry.href}
                  className={cn(
                    'group relative flex min-h-16 w-full touch-manipulation items-start gap-3.5 bg-white/95 px-5 py-4 text-left transition-colors duration-150 hover:bg-emerald-50/60 focus-visible:z-10 active:bg-emerald-50 dark:bg-zinc-900/90 dark:hover:bg-emerald-400/[0.06] dark:active:bg-emerald-400/10 sm:px-6',
                    cornerClass
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200/90 bg-zinc-50 text-zinc-600 transition-colors duration-150 group-hover:border-emerald-700/40 group-hover:bg-emerald-700/10 group-hover:text-emerald-700 dark:border-zinc-800 dark:bg-zinc-800/80 dark:text-zinc-300 dark:group-hover:border-emerald-400/40 dark:group-hover:bg-emerald-400/10 dark:group-hover:text-emerald-400"
                  >
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="text-sm font-semibold text-zinc-900 transition-colors duration-150 group-hover:text-emerald-700 dark:text-zinc-100 dark:group-hover:text-emerald-400">
                        {entry.title}
                      </span>
                      <span
                        translate="no"
                        className="font-mono text-xs text-zinc-500 dark:text-zinc-400"
                      >
                        {entry.path}
                      </span>
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {entry.description}
                    </span>
                  </span>
                  <ArrowRight
                    aria-hidden="true"
                    className="mt-1 size-4 shrink-0 text-zinc-500 transition-[color,transform] duration-150 group-hover:translate-x-0.5 group-hover:text-emerald-700 dark:text-zinc-400 dark:group-hover:text-emerald-400"
                  />
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </section>
  )
}
