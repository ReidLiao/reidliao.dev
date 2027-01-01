'use client'

import { Search, X } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React from 'react'

import { Button } from '~/components/shadcn/button'
import { cn } from '~/lib/utils'
import { type BlogSortOption } from '~/sanity/queries'

import {
  buildBlogHref,
  buildPaginationItems,
  normalizeBlogQuery,
} from './blog-query'
import { CategoryScrollFade } from './CategoryScrollFade'

export type BlogCategoryTab = {
  title: string
  slug?: string
  count: number
}

function isModifiedClick(event: React.MouseEvent<HTMLAnchorElement>) {
  return (
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0
  )
}

export function BlogInteractiveShell({
  tabs,
  activeCategory,
  hasInvalidCategory,
  query,
  sort,
  currentPage,
  totalPages,
  totalCount,
  children,
}: {
  tabs: BlogCategoryTab[]
  activeCategory?: string
  hasInvalidCategory: boolean
  query: string
  sort: BlogSortOption
  currentPage: number
  totalPages: number
  totalCount: number
  children: React.ReactNode
}) {
  const router = useRouter()
  const [isPending, startTransition] = React.useTransition()
  const [inputValue, setInputValue] = React.useState(query)
  const searchInputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    setInputValue(query)
  }, [query])

  const navigate = React.useCallback(
    (href: string, options?: { scroll?: boolean }) => {
      startTransition(() => {
        router.push(href, { scroll: options?.scroll ?? false })
      })
    },
    [router]
  )

  const handleLinkClick = React.useCallback(
    (
      event: React.MouseEvent<HTMLAnchorElement>,
      href: string,
      scroll = false
    ) => {
      if (isModifiedClick(event)) return
      event.preventDefault()
      navigate(href, { scroll })
    },
    [navigate]
  )

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextQuery = normalizeBlogQuery(inputValue)
    const href = buildBlogHref({
      category: hasInvalidCategory ? undefined : activeCategory,
      page: 1,
      query: nextQuery,
      sort,
    })
    navigate(href, { scroll: false })
  }

  const handleClearSearch = () => {
    setInputValue('')
    searchInputRef.current?.focus()
    if (!query) return
    const href = buildBlogHref({
      category: hasInvalidCategory ? undefined : activeCategory,
      page: 1,
      query: '',
      sort,
    })
    navigate(href, { scroll: false })
  }

  const activeCategoryTitle = tabs.find(
    (tab) => tab.slug && tab.slug === activeCategory
  )?.title
  const hasActiveFilter = Boolean(
    query || activeCategory || hasInvalidCategory || sort === 'updated'
  )
  const paginationItems = buildPaginationItems(currentPage, totalPages)

  const emptyMessage = hasInvalidCategory
    ? '未找到该分类，已为你提供全部文章入口。'
    : query
      ? `没有找到与「${query}」相关的文章，试试换个关键词或清空筛选。`
      : '这个分类暂时还没有文章，可以先看看其他文章或推荐选题。'

  return (
    <>
      <section
        aria-label="筛选与检索文章"
        className="mt-6 border-y border-zinc-200/80 py-3 dark:border-zinc-800"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <CategoryScrollFade>
            <nav aria-label="文章分类" className="flex shrink-0 items-center gap-2">
              {tabs.map((tab) => {
                const active =
                  !hasInvalidCategory &&
                  (tab.slug ?? '') === (activeCategory ?? '')
                const empty = tab.count === 0
                const href = buildBlogHref({
                  category: tab.slug,
                  page: 1,
                  query,
                  sort,
                })

                return (
                  <Link
                    key={tab.slug ?? 'all'}
                    href={href}
                    scroll={false}
                    onClick={(event) => handleLinkClick(event, href, false)}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'inline-flex min-h-11 shrink-0 touch-manipulation items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors sm:min-h-9',
                      active
                        ? 'border-emerald-700 bg-emerald-700 text-white dark:border-emerald-400 dark:bg-emerald-400 dark:text-zinc-950'
                        : empty
                          ? 'border-dashed border-zinc-300/90 text-zinc-600 hover:border-emerald-700 hover:text-emerald-700 dark:border-zinc-700/80 dark:text-zinc-400 dark:hover:border-emerald-400 dark:hover:text-emerald-400'
                          : 'border-zinc-300 bg-white/75 text-zinc-700 hover:border-emerald-700 hover:text-emerald-700 dark:border-zinc-700 dark:bg-zinc-900/50 dark:text-zinc-300 dark:hover:border-emerald-400 dark:hover:text-emerald-400'
                    )}
                  >
                    <span>{tab.title}</span>
                    <span
                      className={cn(
                        'font-mono text-xs tabular-nums',
                        active
                          ? 'text-current opacity-90'
                          : 'text-zinc-500 dark:text-zinc-400'
                      )}
                    >
                      {tab.count}
                    </span>
                  </Link>
                )
              })}
            </nav>
          </CategoryScrollFade>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center lg:shrink-0">
            <form
              role="search"
              onSubmit={handleSearchSubmit}
              className="relative flex-1 sm:w-56 sm:flex-none lg:w-60"
            >
              <label htmlFor="blog-search" className="sr-only">
                搜索文章
              </label>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500 dark:text-zinc-400"
              />
              <input
                ref={searchInputRef}
                id="blog-search"
                name="q"
                type="search"
                inputMode="search"
                autoComplete="off"
                spellCheck={false}
                value={inputValue}
                onChange={(event) => setInputValue(event.target.value)}
                placeholder="搜索标题、摘要或分类…"
                className="h-11 w-full rounded-xl border border-zinc-300 bg-white pl-9 pr-11 text-sm text-zinc-900 transition-colors placeholder:text-zinc-500 focus-visible:border-emerald-700 sm:h-9 sm:pr-9 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-400 dark:focus-visible:border-emerald-400 [&::-webkit-search-cancel-button]:appearance-none"
              />
              {inputValue ? (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="清空搜索关键词"
                  className="absolute right-1 top-1/2 inline-flex size-9 -translate-y-1/2 touch-manipulation items-center justify-center rounded-lg text-zinc-500 transition-colors hover:text-zinc-900 sm:size-7 dark:text-zinc-400 dark:hover:text-zinc-100"
                >
                  <X aria-hidden="true" className="size-4" />
                </button>
              ) : null}
            </form>

            <div
              role="group"
              aria-label="文章排序方式"
              className="inline-flex shrink-0 items-center rounded-xl border border-zinc-200/90 bg-zinc-100/80 p-0.5 dark:border-zinc-800 dark:bg-zinc-900/80"
            >
              {(
                [
                  { value: 'latest', label: '最新发布' },
                  { value: 'updated', label: '最近更新' },
                ] as const
              ).map((option) => {
                const active = sort === option.value
                const href = buildBlogHref({
                  category: hasInvalidCategory ? undefined : activeCategory,
                  page: 1,
                  query,
                  sort: option.value,
                })
                return (
                  <Link
                    key={option.value}
                    href={href}
                    scroll={false}
                    onClick={(event) => handleLinkClick(event, href, false)}
                    aria-current={active ? 'true' : undefined}
                    className={cn(
                      'inline-flex min-h-11 flex-1 touch-manipulation items-center justify-center rounded-[10px] px-3 text-xs font-medium whitespace-nowrap transition-colors sm:min-h-8 sm:flex-none',
                      active
                        ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100'
                        : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                    )}
                  >
                    {option.label}
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {hasActiveFilter ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-600 dark:text-zinc-400">
          <p className="min-w-0 break-words tabular-nums">
            {hasInvalidCategory ? (
              '当前分类不存在'
            ) : (
              <>
                {activeCategoryTitle ? `分类「${activeCategoryTitle}」` : '全部文章'}
                {query ? ` · 关键词「${query}」` : ''}
                {sort === 'updated' ? ' · 按最近更新排序' : ''}
                {` · 共 ${totalCount} 篇`}
              </>
            )}
          </p>
          <Link
            href="/blog"
            scroll={false}
            onClick={(event) => handleLinkClick(event, '/blog', false)}
            className="inline-flex min-h-11 touch-manipulation items-center gap-1 font-medium text-emerald-700 underline-offset-4 hover:underline sm:min-h-7 dark:text-emerald-400"
          >
            重置筛选
          </Link>
        </div>
      ) : null}

      <div
        aria-busy={isPending}
        className={cn(
          'mt-6 transition-opacity duration-200 sm:mt-8',
          isPending ? 'opacity-60' : 'opacity-100'
        )}
      >
        <span role="status" aria-live="polite" className="sr-only">
          {isPending ? '正在加载文章列表…' : ''}
        </span>

        {totalCount > 0 ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-7">
            {children}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-white/60 px-5 py-12 text-center dark:border-zinc-700 dark:bg-zinc-900/40">
            <p className="mx-auto max-w-md break-words text-sm leading-relaxed text-pretty text-zinc-600 dark:text-zinc-400">
              {emptyMessage}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button
                asChild
                variant="download"
                className="min-h-11 touch-manipulation rounded-full px-5 sm:min-h-10"
              >
                <Link
                  href="/blog"
                  onClick={(event) => handleLinkClick(event, '/blog', false)}
                >
                  查看全部文章
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="min-h-11 touch-manipulation rounded-full px-5 sm:min-h-10"
              >
                <Link href="/submit">去投稿推荐</Link>
              </Button>
            </div>
          </div>
        )}
      </div>

      {totalPages > 1 ? (
        <nav
          aria-label="文章分页"
          className="mt-10 flex flex-col items-center gap-3"
        >
          <div className="flex flex-wrap items-center justify-center gap-2">
            {currentPage <= 1 ? (
              <button
                type="button"
                disabled
                aria-label="上一页（已是第一页）"
                className="inline-flex h-11 min-w-11 cursor-not-allowed select-none items-center justify-center rounded-full border border-zinc-200 text-sm text-zinc-400 sm:h-9 sm:min-w-9 dark:border-zinc-800 dark:text-zinc-600"
              >
                ‹
              </button>
            ) : (
              <Link
                aria-label="上一页"
                href={buildBlogHref({
                  category: activeCategory,
                  page: currentPage - 1,
                  query,
                  sort,
                })}
                onClick={(event) =>
                  handleLinkClick(
                    event,
                    buildBlogHref({
                      category: activeCategory,
                      page: currentPage - 1,
                      query,
                      sort,
                    }),
                    true
                  )
                }
                className="inline-flex h-11 min-w-11 touch-manipulation items-center justify-center rounded-full border border-zinc-300 text-sm text-zinc-700 transition-colors hover:border-emerald-700 hover:text-emerald-700 sm:h-9 sm:min-w-9 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-emerald-400 dark:hover:text-emerald-400"
              >
                ‹
              </Link>
            )}

            {paginationItems.map((item, index) => {
              if (item === 'ellipsis') {
                return (
                  <span
                    key={`ellipsis-${index}`}
                    aria-hidden="true"
                    className="inline-flex h-11 w-7 select-none items-center justify-center text-sm text-zinc-500 sm:h-9 dark:text-zinc-400"
                  >
                    …
                  </span>
                )
              }

              const active = item === currentPage
              const href = buildBlogHref({
                category: activeCategory,
                page: item,
                query,
                sort,
              })

              return (
                <Link
                  key={item}
                  href={href}
                  onClick={(event) => handleLinkClick(event, href, true)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'inline-flex h-11 min-w-11 touch-manipulation items-center justify-center rounded-full border px-3 text-sm font-medium tabular-nums transition-colors sm:h-9 sm:min-w-9',
                    active
                      ? 'border-emerald-700 bg-emerald-700 text-white dark:border-emerald-400 dark:bg-emerald-400 dark:text-zinc-950'
                      : 'border-zinc-300 text-zinc-700 hover:border-emerald-700 hover:text-emerald-700 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-emerald-400 dark:hover:text-emerald-400'
                  )}
                >
                  {item}
                </Link>
              )
            })}

            {currentPage >= totalPages ? (
              <button
                type="button"
                disabled
                aria-label="下一页（已是最后一页）"
                className="inline-flex h-11 min-w-11 cursor-not-allowed select-none items-center justify-center rounded-full border border-zinc-200 text-sm text-zinc-400 sm:h-9 sm:min-w-9 dark:border-zinc-800 dark:text-zinc-600"
              >
                ›
              </button>
            ) : (
              <Link
                aria-label="下一页"
                href={buildBlogHref({
                  category: activeCategory,
                  page: currentPage + 1,
                  query,
                  sort,
                })}
                onClick={(event) =>
                  handleLinkClick(
                    event,
                    buildBlogHref({
                      category: activeCategory,
                      page: currentPage + 1,
                      query,
                      sort,
                    }),
                    true
                  )
                }
                className="inline-flex h-11 min-w-11 touch-manipulation items-center justify-center rounded-full border border-zinc-300 text-sm text-zinc-700 transition-colors hover:border-emerald-700 hover:text-emerald-700 sm:h-9 sm:min-w-9 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-emerald-400 dark:hover:text-emerald-400"
              >
                ›
              </Link>
            )}
          </div>
          <p className="text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            第 {currentPage} / {totalPages} 页 · 共 {totalCount} 篇
          </p>
        </nav>
      ) : null}
    </>
  )
}
