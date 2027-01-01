import { type Metadata } from 'next'
import { notFound } from 'next/navigation'

import { getBlogCategoryCounts } from '~/sanity/queries'

import { buildBlogMetadata } from '../../../blog-query'
import { BlogListing } from '../../../BlogListing'

export const revalidate = 600

export function generateStaticParams() {
  return []
}

function decodeCategorySegment(segment: string): string | undefined {
  if (!segment.startsWith('c-')) return undefined
  const raw = segment.slice(2)
  if (!raw) return ''
  try {
    return decodeURIComponent(raw)
  } catch {
    return raw
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; page: string }>
}): Promise<Metadata> {
  const { category, page } = await params
  const decoded = decodeCategorySegment(category)
  const number = Number(page)
  if (decoded === undefined || !Number.isSafeInteger(number) || number < 1) {
    return buildBlogMetadata()
  }

  const categorySlug = decoded || undefined
  const categories = categorySlug ? await getBlogCategoryCounts() : []
  const matched = categorySlug
    ? categories.find((item) => item.slug === categorySlug)
    : undefined

  return buildBlogMetadata({
    categorySlug: matched?.slug,
    categoryTitle: matched?.title,
    page: number,
  })
}

export default async function FilteredBlogPage({
  params,
}: {
  params: Promise<{ category: string; page: string }>
}) {
  const { category, page } = await params
  const decoded = decodeCategorySegment(category)
  const number = Number(page)
  if (decoded === undefined || !Number.isSafeInteger(number) || number < 1) {
    notFound()
  }
  return <BlogListing category={decoded || undefined} page={number} />
}
