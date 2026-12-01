import { type Metadata } from 'next'
import Balancer from 'react-wrap-balancer'

import { Projects } from '~/app/(main)/vps/Projects'
import { BreadcrumbJsonLd } from '~/components/BreadcrumbJsonLd'
import { Alert } from '~/components/shadcn/alert'
import { Container } from '~/components/ui/Container'
import { url } from '~/lib'
import { pageMetadata } from '~/lib/page-metadata'

const title = '机房'
const description =
  '这里记录我实际部署并长期用于跑站的 VPS 与线路体验，关注真实使用表现与适用场景；页面也列出相关服务与装备，并注明推广链接信息。'
export const metadata = {
  title,
  description,
  alternates: pageMetadata('/vps').alternates,
  openGraph: {
    ...pageMetadata('/vps').openGraph,
    title,
    description,
    images: [{ url: url('/vps/opengraph-image.png').href }],
  },
  twitter: {
    title,
    description,
    card: 'summary_large_image',
    images: [url('/vps/twitter-image.png').href],
  },
} satisfies Metadata

function Highlight({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-semibold text-zinc-800 dark:text-zinc-100">
      {children}
    </span>
  )
}

export default function ProjectsPage() {
  return (
    <Container className="mt-16 sm:mt-32">
      <BreadcrumbJsonLd
        items={[
          { name: '首页', path: '/' },
          { name: title, path: '/vps' },
        ]}
      />
      <header className="max-w-2xl">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-800 dark:text-zinc-100 sm:text-5xl">
            机房
          </h1>
          <span className="inline-flex items-center gap-2 font-mono text-xs text-zinc-500 dark:text-zinc-400">
            <span
              aria-hidden="true"
              className="h-2 w-2 animate-pulse rounded-full bg-emerald-700 shadow-[0_0_10px_rgba(4,120,87,0.7)] dark:bg-emerald-400"
            />
            运行中
          </span>
        </div>
        <p className="mt-4 text-lg font-medium tracking-tight text-zinc-800 dark:text-zinc-100">
          跑站用到的服务与装备
        </p>
        <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
          <Balancer>
            这里只收录我真正上手部署、
            <Highlight>长期跑站</Highlight>
            的 VPS 与线路。不谈纸面参数，只看
            <Highlight>实际表现</Highlight>
            。
          </Balancer>
        </p>
      </header>
      <div className="mt-8 space-y-5 sm:mt-12">
        <Alert
          variant="info"
          aria-label="推广链接披露"
          className="flex max-w-2xl items-start gap-2 border-zinc-200 bg-zinc-50 px-3 py-2 text-xs leading-relaxed text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
        >
          <span aria-hidden="true" className="shrink-0">ⓘ</span>
          <span>部分链接为推广链接：通过它们购买价格不变，我会获得一点佣金；其中部分还附带专属优惠。</span>
        </Alert>
        <Projects />
      </div>
    </Container>
  )
}

export const revalidate = 3600
