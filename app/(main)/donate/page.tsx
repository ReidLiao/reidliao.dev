import { MessageSquare } from 'lucide-react'
import { type Metadata } from 'next'
import Link from 'next/link'

import { ArticleShare } from '~/components/ArticleShare'
import { BreadcrumbJsonLd } from '~/components/BreadcrumbJsonLd'
import { Badge } from '~/components/shadcn/badge'
import { Container } from '~/components/ui/Container'
import {
  PageHeader,
  pageHeaderContainerClassName,
} from '~/components/ui/PageHeader'
import { env } from '~/env.mjs'
import { pageMetadata } from '~/lib/page-metadata'
import { getDonors } from '~/sanity/queries'

import { DonateChannels, type QrDonationOption } from './DonateChannels'
import { type CryptoDonationOption } from './DonationAddress'
import { DonationToaster } from './DonationToaster'
import { DonorList } from './DonorList'

const title = '捐赠'
const description =
  '如果你愿意支持青柠夜栈，捐赠将用于支付本站 VPS 与域名续费，帮助这个独立维护的技术博客继续运行。页面提供支付宝、微信和加密货币等方式，金额随意。'

const qrChannels: readonly QrDonationOption[] = [
  {
    id: 'alipay',
    name: '支付宝',
    subtitle: '支付宝扫一扫',
    image: '/donate-zfb.png',
    downloadName: 'reidliao-donate-alipay.png',
    alt: '支付宝二维码',
  },
  {
    id: 'wechat',
    name: '微信支付',
    subtitle: '微信扫一扫',
    image: '/donate-wx.png',
    downloadName: 'reidliao-donate-wechat.png',
    alt: '微信支付二维码',
  },
]

const cryptoChannels: readonly CryptoDonationOption[] = [
  {
    id: 'usdt',
    currency: 'USDT',
    network: 'TRC20',
    address: 'TDhvma4ynNtqEANSkcdymnbcs9dGwQA6Wg',
    badge: '手续费低',
  },
  {
    id: 'eth',
    currency: 'ETH',
    network: 'ERC20 主网',
    address: '0x658AD5BA873B67be2F82ca5FDBd82F26019CCe63',
  },
  {
    id: 'btc',
    currency: 'BTC',
    network: '比特币主网',
    address: 'bc1p804dcc3vprr8vdg5ue9uj5acdwrezf6ynh3hkrma7jf4jfmmkhzqwzwrl2',
  },
]

export const metadata = {
  title,
  description,
  alternates: pageMetadata('/donate').alternates,
  openGraph: {
    ...pageMetadata('/donate').openGraph,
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

export default async function DonatePage() {
  const donors = await getDonors()

  return (
    <Container data-donate-page className={pageHeaderContainerClassName}>
      <BreadcrumbJsonLd
        items={[
          { name: '首页', path: '/' },
          { name: title, path: '/donate' },
        ]}
      />
      <ArticleShare
        label="分享页面"
        title={title}
        description={description}
        url={new URL('/donate', env.NEXT_PUBLIC_SITE_URL).href}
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
            {donors && donors.length > 0 ? `${donors.length} 位已支持` : '独立维护'}
          </Badge>
        }
        description={
          <>
            捐赠用于支付本站 <Highlight>VPS 与域名续费</Highlight>
            ，帮助这个独立维护的技术博客继续稳定运行。金额随意（5 / 10 / 20 元仅作参考），提供支付宝、微信与加密货币方式。
          </>
        }
      />

      <div className="mt-6 grid gap-6 sm:mt-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(18rem,1fr)] lg:items-start lg:gap-8">
        <DonateChannels
          qrChannels={qrChannels}
          cryptoChannels={cryptoChannels}
        />

        <aside className="space-y-5">
          <section
            aria-labelledby="donors-heading"
            className="rounded-2xl border border-zinc-200 bg-white/85 p-5 dark:border-zinc-800 dark:bg-zinc-900/60"
          >
            <div className="flex items-baseline justify-between gap-3">
              <h2
                id="donors-heading"
                className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
              >
                感谢名单
              </h2>
              {donors && donors.length > 0 ? (
                <span className="font-mono text-xs tabular-nums text-zinc-600 dark:text-zinc-400">
                  共 {donors.length} 位
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              感谢每一位请咖啡的朋友
            </p>

            {donors === null ? (
              <p className="mt-4 rounded-xl border border-dashed border-zinc-200 px-4 py-4 text-sm text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
                感谢名单暂时无法加载，请稍后刷新重试。
              </p>
            ) : donors.length === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-zinc-200 px-4 py-4 text-sm text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
                虚位以待——第一杯咖啡等你来请。
              </p>
            ) : (
              <DonorList donors={donors} />
            )}
          </section>

          <section
            aria-labelledby="after-donate-heading"
            className="rounded-2xl border border-zinc-200 bg-white/85 p-5 dark:border-zinc-800 dark:bg-zinc-900/60"
          >
            <h2
              id="after-donate-heading"
              className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
            >
              捐后说明
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-pretty text-zinc-600 dark:text-zinc-400">
              支付完成后欢迎在留言墙留个言并告知昵称，我会手动核实并更新感谢名单。上榜仅展示昵称与日期；不提供自助上榜，也不公开邮箱或钱包信息。
            </p>
            <div className="mt-4">
              <Link
                href="/guestbook"
                className="group inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg border border-emerald-700/30 bg-emerald-700/5 px-3.5 py-2 text-sm font-medium text-emerald-700 transition-colors hover:border-emerald-700/50 hover:bg-emerald-700/10 sm:min-h-10 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-400 dark:hover:border-emerald-400/50 dark:hover:bg-emerald-400/15"
              >
                <MessageSquare aria-hidden="true" className="size-4 shrink-0" />
                <span>前往留言墙告知昵称</span>
                <span
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none"
                >
                  →
                </span>
              </Link>
            </div>
          </section>
        </aside>
      </div>

      <DonationToaster />
    </Container>
  )
}

export const revalidate = 60
