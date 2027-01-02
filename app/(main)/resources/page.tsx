import { AlertCircle } from 'lucide-react'
import { type Metadata } from 'next'

import { ArticleShare } from '~/components/ArticleShare'
import { BreadcrumbJsonLd } from '~/components/BreadcrumbJsonLd'
import { Alert } from '~/components/shadcn/alert'
import { Badge } from '~/components/shadcn/badge'
import { Container } from '~/components/ui/Container'
import {
  PageHeader,
  pageHeaderContainerClassName,
} from '~/components/ui/PageHeader'
import { env } from '~/env.mjs'
import { pageMetadata } from '~/lib/page-metadata'
import { cn } from '~/lib/utils'
import {
  getResources,
  getResourcesPageSettings,
  type Resource,
  type ResourcesPageSettings,
} from '~/sanity/queries/resources'

import { ResourceDownloadTips } from './ResourceDownloadTips'
import { ResourceList } from './ResourceSearch'

const title = '资源'
const defaultDescription =
  '青柠夜栈的资源与下载索引，集中整理本站分享的软件和其他资源，提供第三方网盘入口、下载提示与分发方式说明。'

const retiredCategoryBadges = new Set([
  '软件',
  '工具',
  '文档',
  '视频',
  '教程',
  '软件与工具',
  '文档与素材',
])

async function loadResourcesPageSettings(): Promise<ResourcesPageSettings> {
  try {
    return await getResourcesPageSettings()
  } catch (error) {
    console.error('[Sanity resources settings]', error)
    return {}
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await loadResourcesPageSettings()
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
  const [resources, settings] = await Promise.all([
    getResources().catch((error): Resource[] | null => {
      console.error('[Sanity resources]', error)
      return null
    }),
    loadResourcesPageSettings(),
  ])

  const description = settings.description?.trim() || defaultDescription
  const badges =
    settings.badges
      ?.map((badge) => badge.trim())
      .filter((badge) => badge && !retiredCategoryBadges.has(badge)) ?? []
  const downloadTips = settings.downloadTips?.filter((tip) => tip.trim()) ?? []
  const positions = new Map(settings.order?.map((id, index) => [id, index]))
  const position = (id: string) => positions.get(id) ?? positions.size
  const orderedResources =
    resources === null
      ? null
      : [...resources].sort((a, b) => position(a._id) - position(b._id))

  return (
    <Container className={cn(pageHeaderContainerClassName, 'pb-20 sm:pb-0')}>
      <BreadcrumbJsonLd
        items={[
          { name: '首页', path: '/' },
          { name: title, path: '/resources' },
        ]}
      />
      <ArticleShare
        label="分享页面"
        title={title}
        description={description}
        url={new URL('/resources', env.NEXT_PUBLIC_SITE_URL).href}
      />
      <PageHeader
        title={title}
        className="max-w-3xl"
        titleAccessory={
          <Badge variant="default" className="gap-1.5 font-sans tabular-nums">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-current"
            />
            {orderedResources !== null
              ? `共 ${orderedResources.length} 个资源`
              : '资源索引'}
          </Badge>
        }
        description={description}
      />

      {badges.length > 0 ? (
        <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
          {badges.join(' · ')}
        </p>
      ) : null}

      <ResourceDownloadTips tips={downloadTips} />

      {orderedResources === null ? (
        <Alert
          role="alert"
          variant="error"
          className="mt-6 flex items-start gap-2.5 px-4 py-3 text-sm leading-relaxed"
        >
          <AlertCircle
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-rose-700 dark:text-rose-300"
          />
          <p>资源列表暂时无法加载，请稍后刷新页面重试。</p>
        </Alert>
      ) : (
        <ResourceList resources={orderedResources} />
      )}
    </Container>
  )
}

export const revalidate = 30
