'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef } from 'react'

import { type BlogSortOption } from '~/sanity/queries'

import { normalizeBlogQuery, parseBlogPage, parseBlogSort } from './blog-query'

export function BlogQuerySync({
  category,
  page,
  query = '',
  sort = 'latest',
}: {
  category?: string
  page: number
  query?: string
  sort?: BlogSortOption
}) {
  const router = useRouter()
  const search = useSearchParams()
  const requestedCategory = search.get('category')?.trim() || undefined
  const requestedPage = parseBlogPage(search.get('page'))
  const requestedQuery = normalizeBlogQuery(search.get('q'))
  const requestedSort = parseBlogSort(search.get('sort'))
  const lastRefresh = useRef<string | null>(null)

  useEffect(() => {
    if (window.location.pathname !== '/blog') return

    // 同一路径的静态路由可能被复用，只有重写参数与当前列表不符时才补取。
    if (
      requestedCategory === category &&
      requestedPage === page &&
      requestedQuery === query &&
      requestedSort === sort
    ) {
      lastRefresh.current = null
      return
    }
    const key = JSON.stringify([
      requestedCategory,
      requestedPage,
      requestedQuery,
      requestedSort,
    ])
    if (lastRefresh.current === key) return
    lastRefresh.current = key
    router.refresh()
  }, [
    category,
    page,
    query,
    requestedCategory,
    requestedPage,
    requestedQuery,
    requestedSort,
    router,
    sort,
  ])

  return null
}
