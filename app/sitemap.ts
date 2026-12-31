import { sql } from 'drizzle-orm'
import { type MetadataRoute } from 'next'
import { groq } from 'next-sanity'

import { db } from '~/db'
import { guestbook } from '~/db/schema'
import { url } from '~/lib'
import { getPublicSitePosts, publicSitePages } from '~/lib/public-site-pages'
import { client } from '~/sanity/lib/client'

function newest(dates: unknown[]) {
  return dates
    .filter((date): date is string => typeof date === 'string' && Number.isFinite(Date.parse(date)))
    .reduce<string | undefined>(
      (latest, date) => (!latest || Date.parse(date) > Date.parse(latest) ? date : latest),
      undefined
    )
}

async function getSectionDates() {
  return client.withConfig({ useCdn: false }).fetch<{
    settings: string | null
    project: string | null
    resource: string | null
    donor: string | null
    friendLink: string | null
    changelog: string | null
  }>(groq`{
    "settings": *[_type == "settings" && _id == "settings"][0]._updatedAt,
    "project": (*[_id == "settings"][0].projects[]-> | order(_updatedAt desc))[0]._updatedAt,
    "resource": *[_type == "resource" && !(_id in path("drafts.**")) && defined(name) && (defined(url) || count(downloadLinks[defined(url)]) > 0)] | order(_updatedAt desc)[0]._updatedAt,
    "donor": *[_type == "donor" && !(_id in path("drafts.**"))] | order(_updatedAt desc)[0]._updatedAt,
    "friendLink": *[_type == "friendLink" && approved == true && !(_id in path("drafts.**"))] | order(_updatedAt desc)[0]._updatedAt,
    "changelog": *[_type == "changelog" && !(_id in path("drafts.**"))] | order(date desc)[0].date
  }`, {}, { next: { revalidate: 60 } })
}

async function getGuestbookDate() {
  const [row] = await db
    .select({
      lastModified: sql<Date | null>`max(greatest(${guestbook.createdAt}, ${guestbook.updatedAt}, ${guestbook.repliedAt}))`
        .mapWith(guestbook.createdAt),
    })
    .from(guestbook)

  return row?.lastModified?.toISOString()
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, sections, guestbookDate] = await Promise.all([
    getPublicSitePosts(),
    getSectionDates().catch(() => null),
    getGuestbookDate().catch(() => undefined),
  ])

  const articleEntries = posts.map((post) => ({
    url: url(`/blog/${encodeURIComponent(post.slug)}`).href,
    lastModified: newest([post._updatedAt, post.updatedAt, post.publishedAt]),
  }))
  const latestPost = newest(articleEntries.map((entry) => entry.lastModified))
  const sectionDates: Partial<Record<(typeof publicSitePages)[number]['path'], string | undefined>> = {
    '/': newest([latestPost, sections?.settings]),
    '/blog': latestPost,
    '/vps': newest([sections?.settings, sections?.project]),
    '/donate': newest([sections?.donor]),
    '/guestbook': guestbookDate,
    '/about': newest([sections?.changelog]),
    '/links': newest([sections?.friendLink]),
    '/resources': newest([sections?.settings, sections?.resource]),
  }

  return [
    ...publicSitePages.map(({ path }) => ({
      url: url(path).href,
      lastModified: sectionDates[path],
    })),
    ...articleEntries,
  ]
}

export const runtime = 'nodejs'
export const revalidate = 60
