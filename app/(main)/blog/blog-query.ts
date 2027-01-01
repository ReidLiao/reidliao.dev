import { type Metadata } from 'next'

import { pageMetadata } from '~/lib/page-metadata'
import { type BlogCategoryCount, type BlogSortOption } from '~/sanity/queries'

export const BLOG_PAGE_SIZE = 12
export const BLOG_DESCRIPTION =
  '这里记录全栈建站、Docker 自建、系统运维与软件工具——只写自己踩过的坑和验证过的做法。不追流量密码，有 RSS 可订阅，更新也不定期。'

const preferredCategoryOrder = ['软件', '资源', '教程', '随笔']

export function parseBlogSort(value?: string | null): BlogSortOption {
  return value === 'updated' ? 'updated' : 'latest'
}

export function parseBlogPage(value?: string | number | null): number {
  const parsed = typeof value === 'number' ? value : Number(value)
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : 1
}

export function normalizeBlogQuery(value?: string | null): string {
  return (value ?? '').trim().replace(/\s+/g, ' ').slice(0, 80)
}

export function buildBlogHref({
  category,
  page = 1,
  query,
  sort = 'latest',
}: {
  category?: string
  page?: number
  query?: string
  sort?: BlogSortOption
}) {
  const params = new URLSearchParams()
  const cleanCategory = category?.trim()
  const cleanQuery = normalizeBlogQuery(query)

  if (cleanCategory) params.set('category', cleanCategory)
  if (cleanQuery) params.set('q', cleanQuery)
  if (sort === 'updated') params.set('sort', 'updated')
  if (page > 1) params.set('page', String(page))

  const search = params.toString()
  return search ? `/blog?${search}` : '/blog'
}

export function sortBlogCategories(
  categories: BlogCategoryCount[]
): BlogCategoryCount[] {
  return [...categories].sort((a, b) => {
    const aOrder =
      typeof a.order === 'number' && Number.isFinite(a.order) ? a.order : null
    const bOrder =
      typeof b.order === 'number' && Number.isFinite(b.order) ? b.order : null
    if (aOrder !== null && bOrder !== null && aOrder !== bOrder) {
      return aOrder - bOrder
    }
    if ((aOrder !== null) !== (bOrder !== null)) {
      return aOrder !== null ? -1 : 1
    }

    const aPref = preferredCategoryOrder.indexOf(a.title)
    const bPref = preferredCategoryOrder.indexOf(b.title)
    if (aPref !== -1 && bPref !== -1 && aPref !== bPref) {
      return aPref - bPref
    }
    if (aPref !== -1 || bPref !== -1) {
      return aPref !== -1 ? -1 : 1
    }

    return a.title.localeCompare(b.title, 'zh-CN')
  })
}

export function buildPaginationItems(
  currentPage: number,
  totalPages: number
): Array<number | 'ellipsis'> {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  const pages = new Set<number>([1, totalPages])
  for (let p = currentPage - 1; p <= currentPage + 1; p += 1) {
    if (p >= 1 && p <= totalPages) pages.add(p)
  }
  if (currentPage <= 2) {
    pages.add(2)
    pages.add(3)
  }
  if (currentPage >= totalPages - 1) {
    pages.add(totalPages - 2)
    pages.add(totalPages - 1)
  }

  const sorted = [...pages].sort((a, b) => a - b)
  const items: Array<number | 'ellipsis'> = []
  for (let i = 0; i < sorted.length; i += 1) {
    const value = sorted[i]
    const prev = sorted[i - 1]
    if (prev !== undefined && value - prev > 1) {
      items.push('ellipsis')
    }
    items.push(value)
  }
  return items
}

export function buildBlogMetadata({
  categorySlug,
  categoryTitle,
  page = 1,
  query,
  sort = 'latest',
}: {
  categorySlug?: string
  categoryTitle?: string
  page?: number
  query?: string
  sort?: BlogSortOption
} = {}): Metadata {
  const cleanQuery = normalizeBlogQuery(query)
  const titleParts: string[] = []

  if (cleanQuery) {
    titleParts.push(`搜索「${cleanQuery}」`)
  }
  if (categoryTitle) {
    titleParts.push(categoryTitle)
  }
  titleParts.push('近期写作')
  if (sort === 'updated') {
    titleParts.push('最近更新')
  }
  if (page > 1) {
    titleParts.push(`第 ${page} 页`)
  }

  const title = titleParts.join(' · ')
  const canonicalPath = buildBlogHref({
    category: categorySlug,
    page: cleanQuery || sort === 'updated' ? 1 : page,
    sort: 'latest',
  })
  const base = pageMetadata(canonicalPath)

  return {
    title,
    description: BLOG_DESCRIPTION,
    alternates: base.alternates,
    openGraph: {
      ...base.openGraph,
      title,
      description: BLOG_DESCRIPTION,
    },
    twitter: {
      title,
      description: BLOG_DESCRIPTION,
      card: 'summary_large_image',
    },
    ...(cleanQuery
      ? {
          robots: {
            index: false,
            follow: true,
          },
        }
      : {}),
  }
}
