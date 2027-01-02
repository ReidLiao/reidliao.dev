'use client'

import {
  ArrowUpRight,
  Flag,
  FolderOpen,
  LockKeyhole,
  Search,
  SearchX,
  X,
} from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import { PurchaseBlock } from '~/components/PurchaseBlock'
import { Badge } from '~/components/shadcn/badge'
import { Button } from '~/components/shadcn/button'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '~/components/shadcn/empty'
import {
  getLinkHost,
  getResourceTitleDotClassName,
} from '~/config/resources'
import { cn } from '~/lib/utils'
import type { Resource } from '~/sanity/queries/resources'

import {
  ResourceDownloadButton,
  ResourceDownloadToaster,
} from './ResourceDownloadButton'

type AccessFilter = 'all' | 'free' | 'paid'

const fallbackAvatarSrc = '/avatar-clean.webp?v=6'

function ResourceUploaderAvatar({ src }: { src?: string }) {
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null)
  const resolvedSrc = src && failedSrc !== src ? src : fallbackAvatarSrc

  return (
    <span className="block size-6 shrink-0 overflow-hidden rounded-full bg-zinc-100 ring-1 ring-zinc-900/10 dark:bg-zinc-800 dark:ring-white/10">
      <Image
        src={resolvedSrc}
        alt=""
        width={24}
        height={24}
        loading="lazy"
        unoptimized
        onError={() => {
          if (src && failedSrc !== src) {
            setFailedSrc(src)
          }
        }}
        className="block size-full object-cover"
      />
    </span>
  )
}

function ResourceCard({ resource }: { resource: Resource }) {
  const summary = resource.summary?.trim()
  const publishedAt = resource.publishedAt?.trim()
  const size = resource.size?.trim()
  const titleDotClassName = getResourceTitleDotClassName(resource.titleColor)
  const hosts = [
    ...new Set(
      resource.downloadLinks
        .map((link) => getLinkHost(link.url))
        .filter(Boolean)
    ),
  ]

  const metaContent = (
    <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400">
      <div className="flex min-w-0 items-center gap-2">
        <ResourceUploaderAvatar src={resource.avatarSrc} />
        {publishedAt ? (
          <span>
            上传于{' '}
            <time dateTime={publishedAt} className="whitespace-nowrap tabular-nums">
              {publishedAt}
            </time>
          </span>
        ) : (
          <span>站长整理</span>
        )}
      </div>
      <Link
        href="/guestbook"
        aria-label={`反馈失效：${resource.name}`}
        className="-my-2 inline-flex min-h-11 touch-manipulation items-center gap-1 rounded-lg px-1.5 text-xs text-zinc-500 transition-colors hover:text-emerald-700 sm:min-h-9 dark:text-zinc-400 dark:hover:text-emerald-400"
      >
        <Flag aria-hidden="true" className="size-3 shrink-0" />
        <span>失效反馈</span>
      </Link>
    </div>
  )

  return (
    <li className="flex min-w-0 flex-col rounded-2xl border border-zinc-200/90 bg-white/85 p-4 transition-colors hover:border-emerald-700/45 sm:p-5 dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-emerald-400/45">
      <div className="flex items-start justify-between gap-3">
        <h3 className="flex min-w-0 items-start gap-2 text-base font-semibold leading-snug tracking-tight text-zinc-900 wrap-anywhere dark:text-zinc-100">
          {titleDotClassName ? (
            <span
              aria-hidden="true"
              className={cn(
                'mt-2 size-1.5 shrink-0 rounded-full',
                titleDotClassName
              )}
            />
          ) : null}
          <span>{resource.name}</span>
        </h3>

        {resource.paid ? (
          <Badge variant="default" className="shrink-0 gap-1 font-sans">
            <LockKeyhole aria-hidden="true" className="size-3 shrink-0" />
            <span>付费资源</span>
          </Badge>
        ) : (
          <Badge variant="outline" className="shrink-0 font-sans">
            免费获取
          </Badge>
        )}
      </div>

      {summary ? (
        <p className="mt-2 text-sm leading-relaxed text-pretty text-zinc-600 wrap-anywhere dark:text-zinc-400">
          {summary}
        </p>
      ) : null}

      {resource.formats.length > 0 || size || (!resource.paid && hosts.length > 0) ? (
        <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-2">
          {resource.formats.map((format) => (
            <Badge
              key={format}
              variant="secondary"
              className="max-w-full whitespace-normal wrap-anywhere"
            >
              {format}
            </Badge>
          ))}
          {size || (!resource.paid && hosts.length > 0) ? (
            <span className="inline-flex flex-wrap items-center gap-x-1.5 text-xs text-zinc-500 dark:text-zinc-400">
              {size ? (
                <span className="font-mono tabular-nums text-zinc-600 dark:text-zinc-400">
                  体积 {size}
                </span>
              ) : null}
              {size && !resource.paid && hosts.length > 0 ? (
                <span
                  aria-hidden="true"
                  className="text-zinc-300 dark:text-zinc-600"
                >
                  ·
                </span>
              ) : null}
              {!resource.paid && hosts.length > 0 ? (
                <span translate="no" className="font-mono break-all">
                  {hosts.join(' · ')}
                </span>
              ) : null}
            </span>
          ) : null}
        </div>
      ) : null}

      <div className="mt-auto pt-4">
        <div className="border-t border-zinc-200/80 pt-3.5 dark:border-zinc-800/80">
          {resource.paid ? (
            <div className="space-y-3">
              {resource.productId ? (
                <PurchaseBlock
                  source={{
                    id: resource._id,
                    kind: 'resource',
                    product: resource.productId,
                  }}
                  resourceName={resource.name}
                />
              ) : (
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  付费配置待补充，请稍后再试或点击下方反馈告知站长。
                </p>
              )}
              <div className="border-t border-zinc-200/60 pt-2.5 dark:border-zinc-800/60">
                {metaContent}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              {metaContent}
              <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:justify-end">
                {resource.downloadLinks.length > 0 ? (
                  resource.downloadLinks.map((link, index) => (
                    <ResourceDownloadButton
                      key={link.url}
                      name={resource.name}
                      link={link}
                      primary={index === 0}
                      label={
                        resource.downloadLinks.length === 1
                          ? `前往${link.name}`
                          : link.name
                      }
                      fullWidthOnMobile={resource.downloadLinks.length === 1}
                    />
                  ))
                ) : (
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">
                    暂缺可用链接，请点左侧失效反馈告知站长
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </li>
  )
}

export function ResourceList({ resources }: { resources: Resource[] }) {
  const [query, setQuery] = React.useState('')
  const [access, setAccess] = React.useState<AccessFilter>('all')
  const [selectedFormat, setSelectedFormat] = React.useState<string | null>(null)
  const searchInputRef = React.useRef<HTMLInputElement>(null)

  const { hasPaidResources, freeCount, paidCount, formatOptions } =
    React.useMemo(() => {
      let paid = 0
      const formatCounts = new Map<string, number>()

      for (const item of resources) {
        if (item.paid) paid += 1
        const uniqueFormats = new Set(item.formats)
        for (const format of uniqueFormats) {
          formatCounts.set(format, (formatCounts.get(format) ?? 0) + 1)
        }
      }

      const formats = [...formatCounts.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([format, count]) => ({ format, count }))

      return {
        hasPaidResources: paid > 0,
        freeCount: resources.length - paid,
        paidCount: paid,
        formatOptions: formats,
      }
    }, [resources])

  const normalizedQuery = query.trim().toLowerCase()
  const filteredResources = React.useMemo(() => {
    return resources.filter((resource) => {
      if (hasPaidResources) {
        if (access === 'free' && resource.paid) return false
        if (access === 'paid' && !resource.paid) return false
      }
      if (selectedFormat && !resource.formats.includes(selectedFormat)) {
        return false
      }
      if (!normalizedQuery) return true

      const searchable = [
        resource.name,
        resource.summary ?? '',
        resource.size ?? '',
        ...resource.formats,
        ...resource.downloadLinks.flatMap((link) => [
          link.name,
          getLinkHost(link.url),
        ]),
      ]
        .join(' ')
        .toLowerCase()

      return searchable.includes(normalizedQuery)
    })
  }, [access, hasPaidResources, normalizedQuery, resources, selectedFormat])

  const hasActiveFilter = Boolean(
    normalizedQuery ||
      selectedFormat ||
      (hasPaidResources && access !== 'all')
  )

  const handleResetFilters = () => {
    setQuery('')
    setAccess('all')
    setSelectedFormat(null)
    searchInputRef.current?.focus()
  }

  if (!resources.length) {
    return (
      <section aria-labelledby="resources-list-heading" className="mt-6">
        <h2 id="resources-list-heading" className="sr-only">
          资源目录
        </h2>
        <Empty className="rounded-2xl border border-zinc-200 bg-white/85 dark:border-zinc-800 dark:bg-zinc-900/60">
          <EmptyHeader>
            <EmptyMedia>
              <FolderOpen aria-hidden="true" className="size-5" />
            </EmptyMedia>
            <EmptyTitle>暂无收录资源</EmptyTitle>
            <EmptyDescription>
              目前还没有公开收录的资源。如果你有亲自用过的好软件或实用资料，欢迎投稿推荐。
            </EmptyDescription>
          </EmptyHeader>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button
              asChild
              variant="download"
              className="min-h-11 touch-manipulation sm:min-h-9"
            >
              <Link href="/submit">
                投稿推荐
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="min-h-11 touch-manipulation sm:min-h-9"
            >
              <Link href="/blog">浏览博客</Link>
            </Button>
          </div>
        </Empty>
      </section>
    )
  }

  return (
    <>
      <section
        aria-label="检索与筛选资源"
        className="mt-5 border-y border-zinc-200/80 py-3.5 dark:border-zinc-800"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <label htmlFor="resource-search" className="sr-only">
              搜索资源
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-500 dark:text-zinc-400"
            />
            <input
              ref={searchInputRef}
              id="resource-search"
              name="q"
              type="search"
              inputMode="search"
              autoComplete="off"
              spellCheck={false}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Escape' && query) {
                  event.preventDefault()
                  setQuery('')
                }
              }}
              placeholder="搜索名称、简介、格式或网盘…"
              className="h-11 w-full rounded-xl border border-zinc-300 bg-white pr-11 pl-9 text-sm text-zinc-900 transition-colors placeholder:text-zinc-500 focus-visible:border-emerald-700 sm:h-9 sm:pr-9 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-400 dark:focus-visible:border-emerald-400 [&::-webkit-search-cancel-button]:appearance-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  searchInputRef.current?.focus()
                }}
                aria-label="清空搜索关键词"
                className="absolute top-1/2 right-0 inline-flex size-11 -translate-y-1/2 touch-manipulation items-center justify-center rounded-xl text-zinc-500 transition-colors hover:text-zinc-900 sm:right-1 sm:size-7 sm:rounded-lg dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            ) : null}
          </div>

          {hasPaidResources ? (
            <div
              role="group"
              aria-label="按获取方式筛选"
              className="inline-flex shrink-0 items-center self-start rounded-xl border border-zinc-200/90 bg-zinc-100/80 p-0.5 sm:self-auto dark:border-zinc-800 dark:bg-zinc-900/80"
            >
              {(
                [
                  { value: 'all', label: '全部', count: resources.length },
                  { value: 'free', label: '免费', count: freeCount },
                  { value: 'paid', label: '付费', count: paidCount },
                ] as const
              ).map((option) => {
                const active = access === option.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setAccess(option.value)}
                    className={cn(
                      'inline-flex min-h-11 touch-manipulation items-center gap-1 rounded-[10px] px-3 text-xs font-medium whitespace-nowrap transition-colors sm:min-h-8',
                      active
                        ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100'
                        : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                    )}
                  >
                    <span>{option.label}</span>
                    <span className="font-mono text-[11px] tabular-nums opacity-75">
                      {option.count}
                    </span>
                  </button>
                )
              })}
            </div>
          ) : null}
        </div>

        {formatOptions.length > 0 ? (
          <div
            role="group"
            aria-label="按格式筛选"
            className="mt-3 flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              aria-pressed={selectedFormat === null}
              onClick={() => setSelectedFormat(null)}
              className={cn(
                'inline-flex min-h-11 shrink-0 touch-manipulation items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-colors sm:min-h-8',
                selectedFormat === null
                  ? 'border-emerald-700 bg-emerald-700 text-white dark:border-emerald-400 dark:bg-emerald-400 dark:text-zinc-950'
                  : 'border-zinc-300 bg-white/75 text-zinc-700 hover:border-emerald-700 hover:text-emerald-700 dark:border-zinc-700 dark:bg-zinc-900/50 dark:text-zinc-300 dark:hover:border-emerald-400 dark:hover:text-emerald-400'
              )}
            >
              <span>全部格式</span>
              <span
                className={cn(
                  'font-mono text-[11px] tabular-nums',
                  selectedFormat === null
                    ? 'text-current opacity-90'
                    : 'text-zinc-500 dark:text-zinc-400'
                )}
              >
                {resources.length}
              </span>
            </button>

            {formatOptions.map(({ format, count }) => {
              const active = selectedFormat === format
              return (
                <button
                  key={format}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    setSelectedFormat((prev) => (prev === format ? null : format))
                  }
                  className={cn(
                    'inline-flex min-h-11 shrink-0 touch-manipulation items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-colors sm:min-h-8',
                    active
                      ? 'border-emerald-700 bg-emerald-700 text-white dark:border-emerald-400 dark:bg-emerald-400 dark:text-zinc-950'
                      : 'border-zinc-300 bg-white/75 text-zinc-700 hover:border-emerald-700 hover:text-emerald-700 dark:border-zinc-700 dark:bg-zinc-900/50 dark:text-zinc-300 dark:hover:border-emerald-400 dark:hover:text-emerald-400'
                  )}
                >
                  <span>{format}</span>
                  <span
                    className={cn(
                      'font-mono text-[11px] tabular-nums',
                      active
                        ? 'text-current opacity-90'
                        : 'text-zinc-500 dark:text-zinc-400'
                    )}
                  >
                    {count}
                  </span>
                </button>
              )
            })}
          </div>
        ) : null}
      </section>

      {hasActiveFilter ? (
        <div
          aria-live="polite"
          className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-600 dark:text-zinc-400"
        >
          <p className="tabular-nums">
            找到 <strong className="font-semibold text-zinc-900 dark:text-zinc-100">{filteredResources.length}</strong> / {resources.length} 个资源
            {selectedFormat ? ` · 格式：${selectedFormat}` : ''}
            {normalizedQuery ? ` · 关键词：「${query.trim()}」` : ''}
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="-my-2 inline-flex min-h-11 touch-manipulation items-center rounded-lg px-2 font-medium text-emerald-700 transition-colors hover:text-emerald-800 sm:min-h-9 dark:text-emerald-400 dark:hover:text-emerald-300"
          >
            清空筛选
          </button>
        </div>
      ) : null}

      <section aria-labelledby="resources-list-heading" className="mt-5">
        <h2 id="resources-list-heading" className="sr-only">
          资源目录
        </h2>

        {filteredResources.length > 0 ? (
          <ul role="list" className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filteredResources.map((resource) => (
              <ResourceCard key={resource._id} resource={resource} />
            ))}
          </ul>
        ) : (
          <Empty className="rounded-2xl border border-zinc-200 bg-white/85 dark:border-zinc-800 dark:bg-zinc-900/60">
            <EmptyHeader>
              <EmptyMedia>
                <SearchX aria-hidden="true" className="size-5" />
              </EmptyMedia>
              <EmptyTitle>没有找到匹配的资源</EmptyTitle>
              <EmptyDescription>
                当前筛选条件下暂无结果，可以清空搜索与格式筛选，或去投稿页推荐你想找的工具与资料。
              </EmptyDescription>
            </EmptyHeader>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button
                type="button"
                variant="download"
                onClick={handleResetFilters}
                className="min-h-11 touch-manipulation sm:min-h-9"
              >
                清空搜索与筛选
              </Button>
              <Button
                asChild
                variant="outline"
                className="min-h-11 touch-manipulation sm:min-h-9"
              >
                <Link href="/submit">
                  投稿推荐
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </Link>
              </Button>
            </div>
          </Empty>
        )}
      </section>

      <aside
        aria-label="投稿推荐引导"
        className="mt-8 flex flex-col gap-3 rounded-2xl border border-zinc-200/90 bg-white/85 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 dark:border-zinc-800 dark:bg-zinc-900/60"
      >
        <div className="min-w-0 space-y-0.5">
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            有亲自用过的好软件或资料想分享？
          </p>
          <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            欢迎提交工具或资源链接，体验核实后会整理进资源页或写成文章。
          </p>
        </div>
        <Link
          href="/submit"
          className="group inline-flex min-h-11 shrink-0 touch-manipulation items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50/70 px-3.5 py-2 text-sm font-medium text-zinc-700 transition-colors hover:border-emerald-700/45 hover:bg-emerald-700/5 hover:text-emerald-700 sm:min-h-10 dark:border-zinc-700/80 dark:bg-zinc-800/40 dark:text-zinc-200 dark:hover:border-emerald-400/45 dark:hover:bg-emerald-400/10 dark:hover:text-emerald-400"
        >
          <span>前往投稿推荐</span>
          <ArrowUpRight
            aria-hidden="true"
            className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
          />
        </Link>
      </aside>

      <ResourceDownloadToaster />
    </>
  )
}
