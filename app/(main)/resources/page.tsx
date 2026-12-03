import { Download } from 'lucide-react'
import { type Metadata } from 'next'
import Link from 'next/link'

import { BreadcrumbJsonLd } from '~/components/BreadcrumbJsonLd'
import { Alert, AlertTitle } from '~/components/shadcn/alert'
import { Badge } from '~/components/shadcn/badge'
import { Container } from '~/components/ui/Container'
import { url } from '~/lib'
import { pageMetadata } from '~/lib/page-metadata'
import { getResources, getResourcesPageSettings } from '~/sanity/queries/resources'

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

      <Alert
        variant="info"
        aria-labelledby="download-tips-title"
        className="mt-5 border-zinc-200 border-l-2 border-l-emerald-700! bg-white text-sm leading-relaxed dark:border-zinc-800 dark:border-l-emerald-400! dark:bg-zinc-900"
      >
        <AlertTitle id="download-tips-title" className="mb-2 flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
          <Download aria-hidden="true" className="size-4 shrink-0" />
          下载提示
        </AlertTitle>
        <ol className="list-decimal space-y-1.5 pl-5 text-zinc-700 marker:font-bold dark:text-zinc-300">
          <li>
            资源通过夸克网盘分享，本站不托管文件。关于分发方式的说明，请查看<Link
              href="/about#download-strategy"
              className="font-medium text-emerald-700 underline underline-offset-4 dark:text-emerald-400"
            >下载策略</Link>。
          </li>
          {downloadTips.map((tip, index) => (
            <li key={`${index}-${tip}`}>{tip}</li>
          ))}
        </ol>
      </Alert>

      <ResourceList resources={resources} />
    </Container>
  )
}

export const revalidate = 30
