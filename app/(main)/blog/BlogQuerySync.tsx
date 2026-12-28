'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef } from 'react'

export function BlogQuerySync({
  category,
  page,
}: {
  category?: string
  page: number
}) {
  const router = useRouter()
  const search = useSearchParams()
  const requestedCategory = search.get('category') || undefined
  const number = Number(search.get('page'))
  const requestedPage = Number.isSafeInteger(number) && number > 0 ? number : 1
  const lastRefresh = useRef<string | null>(null)

  useEffect(() => {
    if (window.location.pathname !== '/blog') return

    // 同一路径的静态路由可能被复用，只有重写参数与当前列表不符时才补取。
    if (requestedCategory === category && requestedPage === page) {
      lastRefresh.current = null
      return
    }
    const key = JSON.stringify([requestedCategory, requestedPage])
    if (lastRefresh.current === key) return
    lastRefresh.current = key
    router.refresh()
  }, [category, page, requestedCategory, requestedPage, router])

  return null
}
