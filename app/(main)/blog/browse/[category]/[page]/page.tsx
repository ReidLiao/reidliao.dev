import { notFound } from 'next/navigation'

import { BlogListing } from '../../../BlogListing'

export { metadata } from '../../../BlogListing'

export const revalidate = 600

export function generateStaticParams() {
  return []
}

export default async function FilteredBlogPage({
  params,
}: {
  params: Promise<{ category: string; page: string }>
}) {
  const { category, page } = await params
  const number = Number(page)
  if (!category.startsWith('c-') || !Number.isSafeInteger(number) || number < 1) {
    notFound()
  }
  return <BlogListing category={category.slice(2) || undefined} page={number} />
}
