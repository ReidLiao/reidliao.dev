import { Server } from 'lucide-react'
import Image from 'next/image'

import {
  isValidHttpUrl,
  type ResolvedVpsProject,
} from '~/app/(main)/vps/vps-metadata'
import { ExternalLinkIcon } from '~/assets'
import { Badge } from '~/components/shadcn/badge'
import { Card, CardDescription } from '~/components/shadcn/card'
import { cdnImageSrc } from '~/lib/cdn-image'
import { cn } from '~/lib/utils'
import { urlForImage } from '~/sanity/lib/image'

function resolveIconSrc(icon: ResolvedVpsProject['project']['icon']): string | null {
  if (!icon || !('asset' in icon) || !icon.asset) return null
  try {
    const rawUrl = urlForImage(icon)?.size(100, 100).url()
    if (!rawUrl) return null
    return cdnImageSrc(rawUrl, { width: 100, quality: 80 })
  } catch {
    return null
  }
}

export function ProjectCard({ item }: { item: ResolvedVpsProject }) {
  const {
    project,
    isFeatured,
    badgeText,
    badgeVariant,
    specs,
    displayHost,
    ctaLabel,
  } = item
  const { url, icon, name } = project
  const descriptionParagraphs = (project.description ?? '')
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
  const iconSrc = resolveIconSrc(icon)
  const hasValidUrl = isValidHttpUrl(url)

  return (
    <Card
      as="li"
      data-slot="card"
      className={cn(
        'flex h-full w-full flex-col gap-4 rounded-2xl',
        isFeatured
          ? 'border-emerald-700/30 bg-white p-5 ring-1 ring-emerald-700/10 dark:border-emerald-400/30 dark:bg-zinc-900/90 dark:ring-emerald-400/10'
          : 'border-zinc-200 bg-white/85 p-5 dark:border-zinc-800 dark:bg-zinc-900/60'
      )}
    >
      <div
        data-slot="card-header"
        className="flex items-center gap-3"
      >
        <div
          className={cn(
            'flex flex-none items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-zinc-900/10 dark:bg-zinc-800 dark:ring-white/10',
            isFeatured ? 'size-11' : 'size-10'
          )}
        >
          {iconSrc ? (
            <Image
              src={iconSrc}
              alt=""
              width={32}
              height={32}
              sizes="32px"
              className="size-8 rounded-full object-cover"
              loading={isFeatured ? 'eager' : 'lazy'}
              unoptimized
            />
          ) : (
            <Server
              aria-hidden="true"
              className="size-4 text-emerald-700 dark:text-emerald-400"
            />
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2">
          <h3
            data-slot="card-title"
            className={cn(
              'min-w-0 font-semibold tracking-tight wrap-anywhere text-zinc-900 dark:text-zinc-100',
              isFeatured ? 'text-base sm:text-lg' : 'text-base'
            )}
          >
            {name}
          </h3>
          {badgeText ? (
            <Badge
              variant={badgeVariant}
              className={cn(badgeVariant === 'default' && 'gap-1.5')}
            >
              {badgeVariant === 'default' ? (
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-current"
                />
              ) : null}
              {badgeText}
            </Badge>
          ) : null}
        </div>
      </div>

      {specs.length > 0 ? (
        isFeatured ? (
          <dl
            aria-label={`${name}核心规格`}
            className={cn(
              'grid grid-cols-1 divide-y divide-zinc-200/80 overflow-hidden rounded-xl border border-zinc-200/80 bg-zinc-50/80 px-3 sm:divide-x sm:divide-y-0 sm:px-0 dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950/50',
              specs.length === 1
                ? 'sm:grid-cols-1'
                : specs.length === 2
                  ? 'sm:grid-cols-2'
                  : 'sm:grid-cols-3'
            )}
          >
            {specs.map((spec) => (
              <div
                key={spec.label}
                className="flex items-baseline justify-between gap-3 py-2 sm:block sm:px-3 sm:py-2.5"
              >
                <dt className="shrink-0 text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                  {spec.label}
                </dt>
                <dd className="min-w-0 text-right text-xs font-medium tabular-nums wrap-anywhere text-zinc-900 sm:mt-0.5 sm:text-left dark:text-zinc-100">
                  {spec.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <dl
            aria-label={`${name}参考信息`}
            className="divide-y divide-zinc-200/75 overflow-hidden rounded-xl border border-zinc-200/75 bg-zinc-50/75 px-3 dark:divide-zinc-800/80 dark:border-zinc-800/80 dark:bg-zinc-950/40"
          >
            {specs.map((spec) => (
              <div
                key={spec.label}
                className="flex items-baseline justify-between gap-3 py-2"
              >
                <dt className="shrink-0 text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                  {spec.label}
                </dt>
                <dd className="min-w-0 text-right text-xs font-medium tabular-nums wrap-anywhere text-zinc-900 dark:text-zinc-100">
                  {spec.value}
                </dd>
              </div>
            ))}
          </dl>
        )
      ) : null}

      {descriptionParagraphs.length > 0 ? (
        <div data-slot="card-description" className="space-y-1.5">
          {descriptionParagraphs.map((paragraph, index) => (
            <CardDescription
              key={index}
              className="text-sm leading-relaxed tracking-[-0.005em] break-words text-pretty [hanging-punctuation:allow-end] [line-break:strict] text-zinc-600 dark:text-zinc-400"
            >
              {paragraph}
            </CardDescription>
          ))}
        </div>
      ) : null}

      <div
        data-slot="card-footer"
        className="mt-auto flex flex-col gap-3 border-t border-zinc-200/80 pt-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800"
      >
        {displayHost ? (
          <span
            translate="no"
            className="min-w-0 font-mono text-xs text-zinc-600 wrap-anywhere dark:text-zinc-400"
          >
            {displayHost}
          </span>
        ) : null}
        {hasValidUrl ? (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer sponsored"
            aria-label={`${ctaLabel}：${name}（新窗口打开）`}
            className={cn(
              'group inline-flex min-h-11 w-full touch-manipulation items-center justify-between gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-[color,background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:active:scale-[0.98] sm:min-h-9 sm:w-auto sm:justify-center',
              isFeatured
                ? 'border-emerald-700/55 bg-emerald-700/[0.06] text-emerald-800 [@media(hover:hover)_and_(pointer:fine)]:hover:border-emerald-700 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-emerald-700/12 dark:border-emerald-400/50 dark:bg-emerald-400/10 dark:text-emerald-300 dark:[@media(hover:hover)_and_(pointer:fine)]:hover:border-emerald-400 dark:[@media(hover:hover)_and_(pointer:fine)]:hover:bg-emerald-400/15'
                : 'border-zinc-300 bg-white text-zinc-800 [@media(hover:hover)_and_(pointer:fine)]:hover:border-emerald-700/60 [@media(hover:hover)_and_(pointer:fine)]:hover:text-emerald-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:[@media(hover:hover)_and_(pointer:fine)]:hover:border-emerald-400/60 dark:[@media(hover:hover)_and_(pointer:fine)]:hover:text-emerald-300'
            )}
          >
            <span>{ctaLabel}</span>
            <ExternalLinkIcon
              className="size-4 flex-none transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:[@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 motion-safe:[@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </a>
        ) : null}
      </div>
    </Card>
  )
}
