import { type MetadataRoute } from 'next'

import { url } from '~/lib'
import { postModifiedAt } from '~/lib/post-dates'
import { getBlogPostsForSitemap } from '~/sanity/queries'

export default async function sitemap() {
  // Update these dates when the corresponding page content changes.
  const staticMap = [
    {
      url: url('/').href,
      lastModified: '2026-11-29',
    },
    {
      url: url('/blog').href,
      lastModified: '2026-12-03',
    },
    {
      url: url('/vps').href,
      lastModified: '2026-12-03',
    },
    {
      url: url('/donate').href,
      lastModified: '2026-12-03',
    },
    {
      url: url('/guestbook').href,
      lastModified: '2026-11-28',
    },
    {
      url: url('/about').href,
      lastModified: '2026-12-03',
    },
    {
      url: url('/links').href,
      lastModified: '2026-12-03',
    },
    {
      url: url('/resources').href,
      lastModified: '2026-12-03',
    },
    {
      url: url('/submit').href,
      lastModified: '2026-12-03',
    },
  ] satisfies MetadataRoute.Sitemap

  const posts = ((await getBlogPostsForSitemap()) || []).filter(
    // Draft documents are already excluded by the Sanity query. Keep the
    // known test article out of the public sitemap as well.
    (post) => post.slug !== 'test'
  )

  const dynamicMap = posts.map((post) => ({
    url: url(`/blog/${post.slug}`).href,
    lastModified: new Date(
      postModifiedAt(post.publishedAt, post.updatedAt)
    ),
  })) satisfies MetadataRoute.Sitemap

  return [...staticMap, ...dynamicMap]
}

export const runtime = 'nodejs'
export const revalidate = 60
