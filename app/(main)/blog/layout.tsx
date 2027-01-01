import { type ReactNode, Suspense } from 'react'

import { Container } from '~/components/ui/Container'
import { pageHeaderContainerClassName } from '~/components/ui/PageHeader'

function CardSkeleton() {
  return (
    <div className="flex w-full flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-white/80 dark:border-zinc-800 dark:bg-zinc-900/50">
      <div className="aspect-[240/135] w-full animate-pulse bg-zinc-100 dark:bg-zinc-800/60" />
      <div className="flex flex-col gap-3 p-4 sm:p-5">
        <div className="flex gap-1.5">
          <div className="h-5 w-12 animate-pulse rounded-full bg-zinc-100 dark:bg-zinc-800/60" />
          <div className="h-5 w-14 animate-pulse rounded-full bg-zinc-100 dark:bg-zinc-800/60" />
        </div>
        <div className="h-6 w-4/5 animate-pulse rounded-md bg-zinc-100 dark:bg-zinc-800/60" />
        <div className="space-y-1.5">
          <div className="h-4 w-full animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/60" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/60" />
        </div>
        <div className="mt-1 flex items-center gap-3 border-t border-zinc-200/70 pt-3 dark:border-zinc-800/80">
          <div className="h-3.5 w-20 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/60" />
          <div className="h-3.5 w-14 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/60" />
        </div>
      </div>
    </div>
  )
}

function BlogListSkeleton() {
  return (
    <Container className={pageHeaderContainerClassName}>
      <div role="status" aria-busy="true">
        <span className="sr-only">正在加载文章列表…</span>
        <div aria-hidden="true" className="max-w-2xl">
          <div className="h-10 w-44 animate-pulse rounded-lg bg-zinc-100 sm:h-12 dark:bg-zinc-800/60" />
          <div className="my-6 space-y-2">
            <div className="h-4 w-full animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/60" />
            <div className="h-4 w-4/5 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/60" />
          </div>
          <div className="h-9 w-48 animate-pulse rounded-full bg-zinc-100 dark:bg-zinc-800/60" />
        </div>
        <div
          aria-hidden="true"
          className="mt-6 flex flex-wrap items-center justify-between gap-3 border-y border-zinc-200/80 py-3 dark:border-zinc-800"
        >
          <div className="flex gap-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-9 w-16 animate-pulse rounded-full bg-zinc-100 dark:bg-zinc-800/60"
              />
            ))}
          </div>
          <div className="h-9 w-56 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800/60" />
        </div>
        <div
          aria-hidden="true"
          className="mt-6 grid grid-cols-1 gap-6 sm:mt-8 lg:grid-cols-2 lg:gap-7"
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    </Container>
  )
}

export default function BlogLayout({ children }: { children: ReactNode }) {
  // 让列表与各分类共用已显示的 Suspense 边界，切换时保留旧列表直到新内容就绪。
  return <Suspense fallback={<BlogListSkeleton />}>{children}</Suspense>
}
