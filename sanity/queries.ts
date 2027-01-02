import { groq } from 'next-sanity'
import { cache } from 'react'
import type { Image as SanityImage } from 'sanity'

import { getDate } from '~/lib/date'
import { client } from '~/sanity/lib/client'
import { type Post, type PostDetail } from '~/sanity/schemas/post'
import { type Project } from '~/sanity/schemas/project'

export type Donor = {
  _id: string
  name: string
  date: string
  message?: string | null
}

export type ChangelogKind = 'release' | 'update' | 'milestone'

export type ChangelogEntry = {
  _id: string
  date: string
  title: string
  version?: string | null
  kind: ChangelogKind
  detail: string
  highlights?: string[] | null
}

export const getChangelogsQuery = () =>
  groq`
  *[_type == "changelog" && !(_id in path("drafts.**"))]
    | order(date desc, coalesce(sortOrder, 0) desc, _createdAt desc) {
      _id,
      date,
      title,
      version,
      kind,
      detail,
      highlights
    }
  `

export const getChangelogs = async () => {
  try {
    return (
      (await client.withConfig({ useCdn: false }).fetch<ChangelogEntry[]>(
        getChangelogsQuery(),
        {},
        { next: { tags: ['changelogs'], revalidate: 60 } }
      )) ?? []
    )
  } catch (error) {
    console.error('[Sanity changelogs]', error)
    return []
  }
}

export type FriendLink = {
  _id: string
  siteName: string
  url: string
  description: string
  avatar?: (SanityImage & { asset?: { _id?: string; url?: string } }) | null
}

export const getApprovedFriendLinks = () => client.fetch<FriendLink[]>(groq`
  *[_type == "friendLink" && approved == true && !(_id in path("drafts.**"))]
    | order(order asc, siteName asc) {
      _id, siteName, url, description,
      avatar { ..., "asset": asset->{_id, url} }
    }
`, {}, { next: { tags: ['friend-links'], revalidate: 600 } })

export const getDonorsQuery = () =>
  groq`
  *[_type == "donor" && !(_id in path("drafts.**"))]
    | order(date desc, _createdAt desc) {
      _id,
      name,
      date,
      message
    }
  `

export const getDonors = async () => {
  try {
    return (
      (await client.withConfig({ useCdn: false }).fetch<Donor[]>(getDonorsQuery(), {}, {
        next: { tags: ['donors'], revalidate: 60 },
      })) ?? []
    )
  } catch (error) {
    console.error('[Sanity donors]', error)
    return null
  }
}

export type BlogPostSitemapEntry = {
  slug: string
  title: string
  publishedAt: string
  updatedAt?: string | null
  _updatedAt?: string | null
}

export type BlogSortOption = 'latest' | 'updated'

const publicPostFilter = (nowIso = getDate().toISOString()) =>
  `_type == "post" && !(_id in path("drafts.**")) && publishedAt <= "${nowIso}" && defined(slug.current) && coalesce(unlisted, false) != true && slug.current != "test" && !(title match "*勿点*")`

const searchPostPredicate =
  '(title match $searchPattern || description match $searchPattern || count(categories[@->title match $searchPattern]) > 0)'

function normalizeSearchPattern(query?: string): string | undefined {
  const trimmed = query?.trim().replace(/\s+/g, ' ')
  if (!trimmed) return undefined
  return `*${trimmed}*`
}

export const getBlogPostsForSitemapQuery = () =>
  groq`
  *[${publicPostFilter()}] | order(publishedAt desc) {
    "slug": slug.current,
    title,
    publishedAt,
    updatedAt,
    _updatedAt
  }
  `

export const getBlogPostsForSitemap = () =>
  client.withConfig({ useCdn: false }).fetch<BlogPostSitemapEntry[]>(getBlogPostsForSitemapQuery(), {}, {
    next: { tags: ['posts'], revalidate: 60 },
  })

type GetBlogPostsOptions = {
  limit?: number
  offset?: number
  forDisplay?: boolean
  categorySlug?: string
  query?: string
  sort?: BlogSortOption
}

export type BlogCategoryCount = {
  title: string
  slug: string
  count: number
  order?: number | null
}

export const getBlogCategoryCountsQuery = () => {
  const nowIso = getDate().toISOString()
  return groq`
  *[_type == "category" && defined(slug.current) && defined(title)] | order(coalesce(order, 999) asc, title asc) {
    title,
    "slug": slug.current,
    order,
    "count": count(*[${publicPostFilter(nowIso)} && references(^._id)])
  }
`
}

export const getBlogCategoryCounts = () =>
  client.fetch<BlogCategoryCount[]>(getBlogCategoryCountsQuery(), {}, {
    next: { tags: ['posts'], revalidate: 600 },
  })

export const getPublishedBlogPostCount = (
  options?: string | { categorySlug?: string; query?: string }
) => {
  const categorySlug = typeof options === 'string' ? options : options?.categorySlug
  const searchPattern =
    typeof options === 'string' ? undefined : normalizeSearchPattern(options?.query)
  const params: Record<string, string> = {}
  if (categorySlug) params.categorySlug = categorySlug
  if (searchPattern) params.searchPattern = searchPattern

  return client.fetch<number>(
    groq`count(*[${publicPostFilter()}
      ${categorySlug ? '&& $categorySlug in categories[]->slug.current' : ''}
      ${searchPattern ? `&& ${searchPostPredicate}` : ''}])`,
    params,
    { next: { tags: ['posts'], revalidate: 600 } }
  )
}

export const getLatestBlogPostsQuery = ({
  limit = 5,
  offset = 0,
  forDisplay = true,
  categorySlug,
  query,
  sort = 'latest',
}: GetBlogPostsOptions) => {
  const searchPattern = normalizeSearchPattern(query)
  const orderClause =
    sort === 'updated'
      ? 'order(coalesce(pinned, false) desc, coalesce(updatedAt, publishedAt) desc, publishedAt desc)'
      : 'order(coalesce(pinned, false) desc, publishedAt desc)'

  return groq`
  *[${publicPostFilter()}
  ${categorySlug ? '&& $categorySlug in categories[]->slug.current' : ''}
  ${searchPattern ? `&& ${searchPostPredicate}` : ''}] | ${orderClause}[${offset}...${offset + limit}] {
    _id,
    title,
    "slug": slug.current,
    "categories": categories[]->title,
    description,
    publishedAt,
    updatedAt,
    readingTime,
    "pinned": coalesce(pinned, false),
    "hasPurchase": count(body[_type == "purchase"]) > 0,
    "isPaidArticle": count(body[_type == "purchase" && kind == "article"]) > 0,
    "hasDownload": count(body[_type == "download"]) > 0,
    mainImage {
      alt,
      _ref,
      asset->{
        url,
        ${
          forDisplay
            ? '"lqip": metadata.lqip, "dominant": metadata.palette.dominant,'
            : ''
        }
      }
    }
  }`
}

export const getLatestBlogPosts = (options: GetBlogPostsOptions) => {
  const params: Record<string, string> = {}
  if (options.categorySlug) params.categorySlug = options.categorySlug
  const searchPattern = normalizeSearchPattern(options.query)
  if (searchPattern) params.searchPattern = searchPattern

  return client.fetch<Post[] | null>(
    getLatestBlogPostsQuery(options),
    params,
    { next: { tags: ['posts'], revalidate: 600 } }
  )
}

export const getLatestBlogPostsForFeed = () =>
  client.fetch<Post[] | null>(
    groq`*[${publicPostFilter()}]
      | order(publishedAt desc)[0...999] {
        _id,
        title,
        "slug": slug.current,
        "categories": categories[]->title,
        description,
        publishedAt,
        updatedAt,
        readingTime,
        "body": select(count(body[_type == "purchase" && kind == "article"]) > 0 => [], body[_type != "purchase"]{
          ...,
          _type == "image" => {
            "url": asset->url,
            "lqip": asset->metadata.lqip,
            "dimensions": asset->metadata.dimensions,
            ...
          }
        }),
        mainImage {
          _ref,
          asset->{url, mimeType}
        }
      }`,
    {},
    { next: { tags: ['posts'], revalidate: 600 } }
  )

export const getBlogPostQuery = groq`
  *[_type == "post" && slug.current == $slug && !(_id in path("drafts.**"))][0] {
    _id,
    title,
    "slug": slug.current,
    "categories": categories[]->title,
    description,
    publishedAt,
    updatedAt,
    readingTime,
    mood,
    "body": select(count(body[_type == "purchase" && kind == "article"]) > 0 => body[_type == "purchase" && kind == "article"][0...1], body[] {
      ...,
      _type == "image" => {
        "url": asset->url,
        "lqip": asset->metadata.lqip,
        "dimensions": asset->metadata.dimensions,
        ...
      }
    }),
    "headings": select(count(body[_type == "purchase" && kind == "article"]) > 0 => [], body[length(style) == 2 && string::startsWith(style, "h")]),
    mainImage {
      alt,
      _ref,
      asset->{
        url,
        "lqip": metadata.lqip
      }
    },
    "related": *[${publicPostFilter()} && slug.current != $slug && count(categories[@._ref in ^.^.categories[]._ref]) > 0] | order(coalesce(pinned, false) desc, publishedAt desc, _createdAt desc) [0..2] {
      _id,
      title,
      "slug": slug.current,
      "categories": categories[]->title,
      description,
      publishedAt,
      updatedAt,
      readingTime,
      "pinned": coalesce(pinned, false),
      "hasPurchase": count(body[_type == "purchase"]) > 0,
      "isPaidArticle": count(body[_type == "purchase" && kind == "article"]) > 0,
      "hasDownload": count(body[_type == "download"]) > 0,
      mainImage {
        alt,
        _ref,
        asset->{
          url,
          "lqip": metadata.lqip,
          "dominant": metadata.palette.dominant
        }
      },
    }
  }`
export const getBlogPost = cache(async (slug: string) => {
  const post = await client.fetch<PostDetail | undefined, { slug: string }>(
    getBlogPostQuery,
    { slug },
    { next: { tags: [`post:${slug}`, 'posts'], revalidate: 600 } }
  )
  if (!post) return post

  const related = post.related ?? []
  if (related.length >= 3) return post
  const latest = await getLatestBlogPosts({ limit: 12, forDisplay: true })
  const used = new Set([post._id, ...related.map((item) => item._id)])
  const fill = (latest ?? []).filter((item) => !used.has(item._id))
  const merged = [...related, ...fill].slice(0, 3)
  return { ...post, related: merged }
})

export const getSettingsQuery = () =>
  groq`
  *[_type == "settings" && _id == "settings"][0] {
    "projects": projects[]->{
      _id,
      name,
      url,
      description,
      group,
      badge,
      usage,
      region,
      highlight,
      icon
    },
    "heroPhotos": heroPhotos[]{
      "url": asset->url,
      "lqip": asset->metadata.lqip,
      link,
      description
    },
    "limitedOffers": limitedOffers[]{
      _key,
      "company": coalesce(supplier->name, company),
      title,
      subtitle,
      deadline,
      url,
      tags,
      "logo": coalesce(supplier->avatar.asset->url, logo.asset->url)
    },
    offersAllLink,
    offersAvatarNote,
    offersDescription,
    latestSoftware[]{
      _key,
      name,
      updatedAt,
      url,
      "icon": icon.asset->url
    }
}`

export type HeroPhoto = {
  url: string
  lqip?: string
  link?: string | null
  description?: string | null
}

export type HomepageOffer = {
  _key: string
  company: string
  title: string
  subtitle?: string | null
  deadline?: string | null
  logo?: string | null
  url: string
  tags?: string[] | null
}

export type HomepageSoftware = {
  _key: string
  name: string
  updatedAt?: string | null
  icon?: string | null
  url: string
}

export type SiteAnnouncement = {
  enabled?: boolean
  version?: string
  title?: string
  body?: string
  buttonText?: string
  buttonLink?: string
  image?: { _type: 'image'; asset: { _id?: string; _ref?: string; url?: string }; crop?: unknown; hotspot?: unknown } | null
}

export const getAnnouncement = () =>
  client.fetch<SiteAnnouncement | null>(
    groq`*[_type == "settings" && _id == "settings"][0] {
      "announcement": {
        "enabled": announcement.enabled,
        "version": announcement.version,
        "title": announcement.title,
        "body": announcement.body,
        "buttonText": announcement.buttonText,
        "buttonLink": announcement.buttonLink,
        "image": announcement.image { ..., "asset": asset->{_id, _ref, url} }
      }
    }.announcement`,
    {},
    // 发布时 Webhook 使 settings 失效，时间兜底与博客 ISR 保持一致。
    { next: { tags: ['settings'], revalidate: 600 } }
  )

export const getSettings = () =>
  client.fetch<
    {
      projects: Project[] | null
      heroPhotos?: HeroPhoto[] | null
      limitedOffers?: HomepageOffer[] | null
      offersAllLink?: string | null
      offersAvatarNote?: string | null
      offersDescription?: string | null
      latestSoftware?: HomepageSoftware[] | null
    },
    Record<string, never>
  >(getSettingsQuery(), {}, { next: { tags: ['settings'], revalidate: 60 } })
