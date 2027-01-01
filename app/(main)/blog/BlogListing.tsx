import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'

import { ArticleShare } from '~/components/ArticleShare'
import { JsonLd } from '~/components/JsonLd'
import { Badge } from '~/components/shadcn/badge'
import { Container } from '~/components/ui/Container'
import {
  PageHeader,
  pageHeaderContainerClassName,
} from '~/components/ui/PageHeader'
import { env } from '~/env.mjs'
import { url } from '~/lib'
import {
  type BlogSortOption,
  getBlogCategoryCounts,
  getLatestBlogPosts,
  getPublishedBlogPostCount,
} from '~/sanity/queries'

import {
  BLOG_DESCRIPTION,
  BLOG_PAGE_SIZE,
  buildBlogHref,
  buildBlogMetadata,
  normalizeBlogQuery,
  sortBlogCategories,
} from './blog-query'
import { BlogInteractiveShell } from './BlogInteractiveShell'
import { BlogPosts } from './BlogPosts'
import { BlogQuerySync } from './BlogQuerySync'
import { RssCopyLink } from './RssCopyLink'

export const metadata = buildBlogMetadata()

function Highlight({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
      {children}
    </span>
  )
}

export async function BlogListing({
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
  const cleanCategory = category?.trim() || undefined
  const cleanQuery = normalizeBlogQuery(query)

  const [categoryCounts, allTotal] = await Promise.all([
    getBlogCategoryCounts(),
    getPublishedBlogPostCount(),
  ])

  const selectedCategory = cleanCategory
    ? categoryCounts.find((item) => item.slug === cleanCategory)
    : undefined
  const hasInvalidCategory = Boolean(cleanCategory && !selectedCategory)
  const safeCategory = selectedCategory?.slug

  const safeTotal = hasInvalidCategory
    ? 0
    : !safeCategory && !cleanQuery
      ? allTotal
      : await getPublishedBlogPostCount({
          categorySlug: safeCategory,
          query: cleanQuery || undefined,
        })

  const totalPages = Math.max(1, Math.ceil(safeTotal / BLOG_PAGE_SIZE))
  if (safeTotal > 0 && page > totalPages) {
    redirect(
      buildBlogHref({
        category: safeCategory,
        page: totalPages,
        query: cleanQuery,
        sort,
      })
    )
  }

  const currentPage = Math.min(page, totalPages)
  const posts =
    safeTotal === 0
      ? []
      : (await getLatestBlogPosts({
          limit: BLOG_PAGE_SIZE,
          offset: (currentPage - 1) * BLOG_PAGE_SIZE,
          categorySlug: safeCategory,
          query: cleanQuery || undefined,
          sort,
          forDisplay: true,
        })) ?? []

  const orderedCategories = sortBlogCategories(categoryCounts)
  const tabs = [
    { title: '全部', slug: undefined, count: allTotal },
    ...orderedCategories.map((item) => ({
      title: item.title,
      slug: item.slug,
      count: item.count,
    })),
  ]

  const currentHref = buildBlogHref({
    category: safeCategory,
    page: currentPage,
    query: cleanQuery,
    sort,
  })
  const collectionUrl = url(currentHref).href
  const shareUrl = new URL(currentHref, env.NEXT_PUBLIC_SITE_URL).href
  const feedUrl = new URL('/feed.xml', env.NEXT_PUBLIC_SITE_URL).href
  const shareTitle = selectedCategory
    ? `近期写作 · ${selectedCategory.title}`
    : '近期写作'
  const breadcrumbItems = [
    { name: '首页', item: url('/').href },
    { name: '近期写作', item: url('/blog').href },
    ...(selectedCategory
      ? [{ name: selectedCategory.title, item: collectionUrl }]
      : []),
  ]

  return (
    <Container className={pageHeaderContainerClassName}>
      <Suspense fallback={null}>
        <BlogQuerySync
          category={cleanCategory}
          page={currentPage}
          query={cleanQuery}
          sort={sort}
        />
      </Suspense>
      <ArticleShare
        label="分享页面"
        title={shareTitle}
        description={BLOG_DESCRIPTION}
        url={shareUrl}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'CollectionPage',
              '@id': `${collectionUrl}#collection`,
              url: collectionUrl,
              name: shareTitle,
              description: BLOG_DESCRIPTION,
              inLanguage: 'zh-CN',
              mainEntity: {
                '@type': 'ItemList',
                numberOfItems: posts.length,
                itemListElement: posts.map((post, index) => ({
                  '@type': 'ListItem',
                  position: (currentPage - 1) * BLOG_PAGE_SIZE + index + 1,
                  url: url(`/blog/${post.slug}`).href,
                  name: post.title,
                })),
              },
              breadcrumb: { '@id': `${collectionUrl}#breadcrumb` },
            },
            {
              '@type': 'BreadcrumbList',
              '@id': `${collectionUrl}#breadcrumb`,
              itemListElement: breadcrumbItems.map((item, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                name: item.name,
                item: item.item,
              })),
            },
          ],
        }}
      />

      <PageHeader
        title="近期写作"
        titleAccessory={
          allTotal > 0 ? (
            <Badge variant="default" className="gap-1.5 font-sans tabular-nums">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-current"
              />
              {allTotal} 篇
            </Badge>
          ) : null
        }
        description={
          <>
            这里记录
            <Highlight>全栈建站</Highlight>、
            <Highlight>
              <span translate="no">Docker</span> 自建
            </Highlight>
            、<Highlight>系统运维</Highlight>
            与软件工具——只写自己踩过的坑和验证过的做法。不追流量密码，有{' '}
            <span translate="no">RSS</span> 可订阅，更新也不定期。
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <RssCopyLink feedUrl={feedUrl} />
        <Link
          href="/submit"
          className="group inline-flex min-h-11 touch-manipulation items-center gap-1 rounded-full px-2 text-sm font-medium text-emerald-700 transition-colors hover:text-emerald-800 sm:min-h-9 dark:text-emerald-400 dark:hover:text-emerald-300"
        >
          <span>投稿推荐</span>
          <span
            aria-hidden="true"
            className="transition-transform group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0"
          >
            →
          </span>
        </Link>
      </div>

      <BlogInteractiveShell
        tabs={tabs}
        activeCategory={safeCategory}
        hasInvalidCategory={hasInvalidCategory}
        query={cleanQuery}
        sort={sort}
        currentPage={currentPage}
        totalPages={totalPages}
        totalCount={safeTotal}
      >
        <BlogPosts posts={posts} priorityCount={2} />
      </BlogInteractiveShell>
    </Container>
  )
}
