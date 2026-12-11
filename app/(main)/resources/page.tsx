import { type Metadata } from 'next'

import { BreadcrumbJsonLd } from '~/components/BreadcrumbJsonLd'
import { Badge } from '~/components/shadcn/badge'
import { Container } from '~/components/ui/Container'
import { url } from '~/lib'
import { pageMetadata } from '~/lib/page-metadata'
import { getResources, getResourcesPageSettings } from '~/sanity/queries/resources'

import { ResourceDownloadTips } from './ResourceDownloadTips'
import { ResourceList } from './ResourceSearch'

const title = '资源'
const defaultDescription =
  '青柠夜栈的资源与下载索引，集中整理本站分享的软件和其他资源，提供夸克网盘入口、下载提示与分发方式说明。'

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
      images: [url('/twitter-image.png').href],
    },
  }
}

export default async function ResourcesPage() {
  const [resources, settings] = await Promise.all([getResources(), getResourcesPageSettings()])
  const description = settings.description?.trim()
  const badges = settings.badges?.filter((badge) => badge.trim()) ?? []
  const downloadTips = settings.downloadTips?.filter((tip) => tip.trim()) ?? []
  const positions = new Map(settings.order?.map((id, index) => [id, index]))
  const position = (id: string) => positions.get(id) ?? positions.size
  const orderedResources = [...resources].sort((a, b) => position(a._id) - position(b._id))

  return (
    <Container className="mt-16 sm:mt-32">
      <BreadcrumbJsonLd
        items={[
          { name: '首页', path: '/' },
          { name: title, path: '/resources' },
        ]}
      />
      <header className="max-w-2xl">
        <p className="font-mono text-sm text-zinc-500 dark:text-zinc-400">
          /resources
        </p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-5xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-4 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
            {description}
          </p>
        ) : null}
      </header>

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
