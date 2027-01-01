import { type Metadata } from 'next'

import { getBlogCategoryCounts } from '~/sanity/queries'

import {
  buildBlogMetadata,
  normalizeBlogQuery,
  parseBlogPage,
  parseBlogSort,
} from '../../blog-query'
import { BlogListing } from '../../BlogListing'

export const dynamic = 'force-dynamic'

type SearchPageParams = {
  category?: string | string[]
  page?: string | string[]
  q?: string | string[]
  sort?: string | string[]
}

function firstParam(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SearchPageParams>
}): Promise<Metadata> {
  const resolved = await searchParams
  const categorySlug = firstParam(resolved.category)?.trim() || undefined
  const page = parseBlogPage(firstParam(resolved.page))
  const query = normalizeBlogQuery(firstParam(resolved.q))
  const sort = parseBlogSort(firstParam(resolved.sort))

  const categories = categorySlug ? await getBlogCategoryCounts() : []
  const matched = categorySlug
    ? categories.find((item) => item.slug === categorySlug)
    : undefined

  return buildBlogMetadata({
    categorySlug: matched?.slug,
    categoryTitle: matched?.title,
    page,
    query,
    sort,
  })
}

export default async function SearchBlogPage({
  searchParams,
}: {
  searchParams: Promise<SearchPageParams>
}) {
  const resolved = await searchParams
  const category = firstParam(resolved.category)?.trim() || undefined
  const page = parseBlogPage(firstParam(resolved.page))
  const query = normalizeBlogQuery(firstParam(resolved.q))
  const sort = parseBlogSort(firstParam(resolved.sort))

  return (
    <BlogListing category={category} page={page} query={query} sort={sort} />
  )
}
