import { type Metadata } from 'next'

import { ArticleShare } from '~/components/ArticleShare'
import { BreadcrumbJsonLd } from '~/components/BreadcrumbJsonLd'
import { Badge } from '~/components/shadcn/badge'
import { Container } from '~/components/ui/Container'
import { PageHeader, pageHeaderContainerClassName } from '~/components/ui/PageHeader'
import { env } from '~/env.mjs'
import { pageMetadata } from '~/lib/page-metadata'
import { getResources, getResourcesPageSettings } from '~/sanity/queries/resources'

import { ResourceDownloadTips } from './ResourceDownloadTips'
import { ResourceList } from './ResourceSearch'

const title = '资源'
const defaultDescription =
  '青柠夜栈的资源与下载索引，集中整理本站分享的软件和其他资源，提供夸克网盘入口、下载提示与分发方式说明。'

const retiredCategoryBadges = new Set(['软件', '工具', '文档', '视频', '教程', '软件与工具', '文档与素材'])

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getResourcesPageSettings()
  const description = settings.description?.trim() || defaultDescription
  const page = pageMetadata('/resources')

  return {
    title,
    description,
    ...page,
    openGraph: {
      ...page.openGraph,
      title,
      description,
    },
    twitter: {
      title,
      description,
      card: 'summary_large_image',
    },
  }
}

export default async function ResourcesPage() {
  const [resources, settings] = await Promise.all([getResources(), getResourcesPageSettings()])
  const description = settings.description?.trim()
  const badges = settings.badges?.map((badge) => badge.trim()).filter((badge) => badge && !retiredCategoryBadges.has(badge)) ?? []
  const downloadTips = settings.downloadTips?.filter((tip) => tip.trim()) ?? []
  const positions = new Map(settings.order?.map((id, index) => [id, index]))
  const position = (id: string) => positions.get(id) ?? positions.size
  const orderedResources = [...resources].sort((a, b) => position(a._id) - position(b._id))

  return (
    <Container className={pageHeaderContainerClassName}>
      <BreadcrumbJsonLd
        items={[
          { name: '首页', path: '/' },
          { name: title, path: '/resources' },
        ]}
      />
      <ArticleShare
        label="分享页面"
        title={title}
        description={description || defaultDescription}
        url={new URL('/resources', env.NEXT_PUBLIC_SITE_URL).href}
      />
      <PageHeader title={title} pagePath="/resources" description={description} />

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Badge>共 {resources.length} 个资源</Badge>
        {badges.map((badge) => (
          <Badge key={badge} variant="secondary">
            {badge}
          </Badge>
        ))}
      </div>

      <ResourceDownloadTips tips={downloadTips} />
      <ResourceList resources={orderedResources} />
    </Container>
  )
}

export const revalidate = 30
