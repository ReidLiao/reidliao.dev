import { Info } from 'lucide-react'
import { type Metadata } from 'next'

import { Projects } from '~/app/(main)/vps/Projects'
import { buildVpsSections } from '~/app/(main)/vps/vps-metadata'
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
import { getSettings } from '~/sanity/queries'
import { type Project } from '~/sanity/schemas/project'

const title = '机房'
const description =
  '这里记录我实际部署并长期用于跑站的服务器与云服务，关注真实使用表现与适用场景；页面也整理常用官方优惠入口，并透明注明推广链接信息。'

export const metadata = {
  title,
  description,
  alternates: pageMetadata('/vps').alternates,
  openGraph: {
    ...pageMetadata('/vps').openGraph,
    title,
    description,
  },
  twitter: {
    title,
    description,
    card: 'summary_large_image',
  },
} satisfies Metadata

function Highlight({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
      {children}
    </span>
  )
}

export default async function ProjectsPage() {
  let rawProjects: Array<Project | null | undefined> = []
  try {
    const settings = await getSettings()
    if (Array.isArray(settings?.projects)) {
      rawProjects = settings.projects
    }
  } catch (error) {
    console.error('[Sanity settings/vps]', error)
  }
  const { sections, activeCount } = buildVpsSections(rawProjects)

  return (
    <Container className={pageHeaderContainerClassName}>
      <BreadcrumbJsonLd
        items={[
          { name: '首页', path: '/' },
          { name: title, path: '/vps' },
        ]}
      />
      <ArticleShare
        label="分享页面"
        title={title}
        description={description}
        url={new URL('/vps', env.NEXT_PUBLIC_SITE_URL).href}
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
            {activeCount > 0 ? `${activeCount}台在用` : '长期自用记录'}
          </Badge>
        }
        description={
          <>
            这里收录我实际部署并
            <Highlight>长期跑站</Highlight>
            的服务器与云服务，不谈纸面参数，只看
            <Highlight>实际表现</Highlight>
            。
          </>
        }
      />
      <div className="mt-6 space-y-10 sm:mt-8 sm:space-y-14">
        <Alert
          variant="neutral"
          aria-label="优惠说明"
          className="flex w-full items-start gap-2.5 px-3.5 py-2.5 text-xs leading-relaxed sm:items-center sm:text-sm"
        >
          <Info
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-emerald-700 sm:mt-0 dark:text-emerald-400"
          />
          <p className="text-pretty">
            使用本站链接前往购买可享渠道或官方专属优惠，到手价比日常价更划算，且不会产生任何额外费用。
          </p>
        </Alert>
        <Projects sections={sections} />
      </div>
    </Container>
  )
}

export const revalidate = 3600
