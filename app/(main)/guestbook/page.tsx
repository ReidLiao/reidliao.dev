import { type Metadata } from 'next'

import { QueryProvider } from '~/app/QueryProvider'
import { ArticleShare } from '~/components/ArticleShare'
import { BreadcrumbJsonLd } from '~/components/BreadcrumbJsonLd'
import { Container } from '~/components/ui/Container'
import { PageHeader, pageHeaderContainerClassName } from '~/components/ui/PageHeader'
import { fetchGuestbookMessages } from '~/db/queries/guestbook'
import { env } from '~/env.mjs'
import { pageMetadata } from '~/lib/page-metadata'

import { Guestbook } from './Guestbook'

const title = '留言墙'
const description =
  '欢迎留下足迹：可以是对文章的看法、技术勘误，也可以是一句鼓励或槽点。每条留言我都会看到，聊自建、运维或软件折腾都欢迎。'
export const dynamic = 'force-dynamic'

export const metadata = {
  title,
  description,
  alternates: pageMetadata('/guestbook').alternates,
  openGraph: {
    ...pageMetadata('/guestbook').openGraph,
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
    <span className="font-semibold text-zinc-800 dark:text-zinc-100">
      {children}
    </span>
  )
}

export default async function GuestBookPage() {
  const guestbookPage = await fetchGuestbookMessages()

  return (
    <Container className={pageHeaderContainerClassName}>
      <BreadcrumbJsonLd
        items={[
          { name: '首页', path: '/' },
          { name: title, path: '/guestbook' },
        ]}
      />
      <ArticleShare
        label="分享页面"
        title={title}
        description={description}
        url={new URL('/guestbook', env.NEXT_PUBLIC_SITE_URL).href}
      />
      <PageHeader
        title={title}
        description={
          <>
            欢迎留下足迹：可以是对文章的看法、
            <Highlight>技术勘误</Highlight>
            ，也可以是一句鼓励或槽点。每条留言我都会看到，聊自建、运维或软件折腾都欢迎。
          </>
        }
      />
      <div className="mt-16 sm:mt-20">
        <QueryProvider>
          <Guestbook {...guestbookPage} />
        </QueryProvider>
      </div>
    </Container>
  )
}
