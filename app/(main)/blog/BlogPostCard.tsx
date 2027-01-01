import { Pin } from 'lucide-react'
import Link from 'next/link'

import { CalendarIcon, CursorClickIcon, HourglassIcon } from '~/assets'
import { ResponsiveSanityImage } from '~/components/ResponsiveSanityImage'
import { Badge } from '~/components/shadcn/badge'
import { formatPostDate, hasMeaningfulUpdate } from '~/lib/post-dates'
import { cn } from '~/lib/utils'
import { type Post } from '~/sanity/schemas/post'

import { LivePostViewCount } from './LivePostMetrics'

export function BlogPostCard({
  post,
  headingAs = 'h2',
  priority = false,
}: {
  post: Post
  headingAs?: 'h2' | 'h3'
  priority?: boolean
}) {
  const {
    title,
    slug,
    description,
    mainImage,
    publishedAt,
    updatedAt,
    categories,
    readingTime,
    pinned,
    isPaidArticle,
    hasPurchase,
    hasDownload,
  } = post

  const Heading = headingAs
  const validCategories = Array.isArray(categories)
    ? categories.filter(Boolean).slice(0, 2)
    : []
  const isUpdated = hasMeaningfulUpdate(publishedAt, updatedAt)
  const displayDate = isUpdated && updatedAt ? updatedAt : publishedAt
  const validReadingMinutes =
    typeof readingTime === 'number' && Number.isFinite(readingTime) && readingTime > 0
      ? Math.max(1, Math.round(readingTime))
      : null
  const excerpt = description?.trim()

  const paidLabel = isPaidArticle
    ? '付费阅读'
    : hasPurchase
      ? '付费资源'
      : null
  const showDownloadBadge = !paidLabel && Boolean(hasDownload)
  const hasTopBadges =
    Boolean(pinned) ||
    Boolean(paidLabel) ||
    showDownloadBadge ||
    validCategories.length > 0

  return (
    <article
      className={cn(
        'group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border transition-[border-color,background-color,transform] duration-200 hover:-translate-y-0.5 motion-reduce:hover:translate-y-0',
        pinned
          ? 'border-emerald-700/35 bg-white ring-1 ring-emerald-700/10 hover:border-emerald-700/60 has-[:focus-visible]:border-emerald-700 dark:border-emerald-400/35 dark:bg-zinc-900/80 dark:ring-emerald-400/10 dark:hover:border-emerald-400/60 dark:has-[:focus-visible]:border-emerald-400'
          : 'border-zinc-200/90 bg-white/90 hover:border-emerald-700/50 has-[:focus-visible]:border-emerald-700 dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-emerald-400/50 dark:has-[:focus-visible]:border-emerald-400'
      )}
    >
      <div className="relative aspect-[240/135] w-full overflow-hidden border-b border-zinc-200/70 bg-zinc-100 dark:border-zinc-800/80 dark:bg-zinc-950">
        <ResponsiveSanityImage
          src={mainImage.asset.url}
          variant="card"
          quality={90}
          alt=""
          className="object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:group-hover:scale-100"
          placeholder={mainImage.asset.lqip ? 'blur' : 'empty'}
          blurDataURL={mainImage.asset.lqip}
          fill
          sizes="(min-width: 1024px) min(512px, calc(50vw - 112px)), (min-width: 640px) min(672px, calc(100vw - 128px)), calc(100vw - 32px)"
          priority={priority}
          loading={priority ? 'eager' : 'lazy'}
        />
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {hasTopBadges ? (
          <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
            {pinned ? (
              <Badge variant="default" className="gap-1">
                <Pin aria-hidden="true" className="size-3" />
                置顶
              </Badge>
            ) : null}
            {paidLabel ? <Badge variant="offer">{paidLabel}</Badge> : null}
            {showDownloadBadge ? <Badge variant="outline">含下载</Badge> : null}
            {validCategories.map((category) => (
              <Badge key={category} variant="secondary">
                {category}
              </Badge>
            ))}
          </div>
        ) : null}

        <Heading className="text-base font-semibold leading-snug tracking-tight text-balance text-zinc-900 transition-colors group-hover:text-emerald-700 sm:text-lg dark:text-zinc-100 dark:group-hover:text-emerald-400">
          <Link
            href={`/blog/${slug}`}
            prefetch={false}
            className="line-clamp-2 touch-manipulation break-words after:absolute after:inset-0 after:content-['']"
          >
            {title}
          </Link>
        </Heading>

        {excerpt ? (
          <p className="mt-2 line-clamp-2 break-words text-sm leading-relaxed text-pretty text-zinc-600 dark:text-zinc-400">
            {excerpt}
          </p>
        ) : null}

        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 border-t border-zinc-200/70 pt-3 text-xs font-medium tabular-nums text-zinc-500 dark:border-zinc-800/80 dark:text-zinc-400">
            <span
              className="inline-flex items-center gap-1"
              title={
                isUpdated
                  ? `发布于 ${formatPostDate(publishedAt)}`
                  : undefined
              }
            >
              <CalendarIcon aria-hidden="true" className="size-3.5 shrink-0" />
              <time dateTime={displayDate}>
                {isUpdated
                  ? `更新于 ${formatPostDate(displayDate)}`
                  : formatPostDate(publishedAt)}
              </time>
            </span>

            {validReadingMinutes !== null ? (
              <span className="inline-flex items-center gap-1">
                <HourglassIcon aria-hidden="true" className="size-3.5 shrink-0" />
                <span>{validReadingMinutes} 分钟</span>
              </span>
            ) : null}

            <span className="inline-flex items-center gap-1">
              <CursorClickIcon aria-hidden="true" className="size-3.5 shrink-0" />
              <LivePostViewCount postId={post._id} srSuffix=" 次阅读" />
            </span>
          </div>
        </div>
      </div>
    </article>
  )
}
