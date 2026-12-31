'use client'

import { ExternalLink, LockKeyhole } from 'lucide-react'
import { lazy, Suspense, useEffect, useState } from 'react'

import { useSiteAuth } from '~/app/(main)/SiteAuth'
import { Button } from '~/components/shadcn/button'
import type { Source } from '~/lib/purchases/catalog'
import { yuan } from '~/lib/purchases/price'

const PaidBody = lazy(async () => ({
  default: (await import('./PostPortableText')).PostPortableText,
}))

type State = {
  name: string
  amount: number
  steps: number[]
  paid: number
  userId: string | null
  orderId?: string
  pending: boolean
  unlocked: boolean
  refunding: boolean
  body?: unknown[]
  link?: string
}

export function PurchaseBlock({ source }: { source: Source }) {
  const { user, restoringSession } = useSiteAuth()
  const key = [source.id, source.product, source.kind, user?.id].join(':')
  return (
    <div id={'buy-' + source.product} className="scroll-mt-24">
      {restoringSession ? (
        <span role="status">正在确认账号…</span>
      ) : (
        <Purchase key={key} source={source} />
      )}
    </div>
  )
}

function Purchase({ source }: { source: Source }) {
  const { user, signIn } = useSiteAuth()
  const [state, setState] = useState<State | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [refresh, setRefresh] = useState(0)
  const params = new URLSearchParams(source).toString()
  const compact = source.kind === 'resource'
  const reading = source.kind === 'article'

  useEffect(() => {
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout>
    let retries = 0
    const reload = () => {
      setBusy(false)
      setRefresh((v) => v + 1)
    }
    const load = async () => {
      try {
        const result = await fetch('/api/purchases?' + params, {
          cache: 'no-store',
          signal: controller.signal,
        })
        if (!result.ok) throw new Error()
        const data = (await result.json()) as State
        if (controller.signal.aborted) return
        if ((data.userId ?? null) !== (user?.id ?? null)) throw new Error()
        setState(data)
        setError('')
        if (data.pending && !data.unlocked && retries++ < 12)
          timer = setTimeout(() => void load(), 2500)
      } catch {
        if (!controller.signal.aborted) setError('暂时无法确认购买状态。')
      }
    }
    void load()
    window.addEventListener('pageshow', reload)
    return () => {
      controller.abort()
      clearTimeout(timer)
      window.removeEventListener('pageshow', reload)
    }
  }, [params, refresh, user?.id])

  async function buy() {
    if (!user) {
      signIn()
      return
    }
    if (!state || busy) return
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/purchases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...source,
          amount: state.amount,
          paid: state.paid,
        }),
      })
      const data = (await response.json()) as { url?: string; error?: string }
      if (!response.ok || !data.url) {
        setError(data.error ?? '暂时无法发起支付。')
        setBusy(false)
        return
      }
      window.location.assign(data.url)
    } catch {
      setError('支付请求失败，请先刷新订单状态。')
      setBusy(false)
    }
  }

  if (state?.unlocked && reading && state.body)
    return (
      <>
        <p className="text-sm text-emerald-700 dark:text-emerald-400">
          已购买 · 全文已解锁
        </p>
        <Suspense fallback={<p role="status">正在加载全文…</p>}>
          <PaidBody value={state.body} />
        </Suspense>
      </>
    )
  const split = state?.steps.length === 2
  const action = state?.paid
    ? '继续支付第二笔'
    : split
      ? '支付第一笔'
      : state?.pending
        ? '继续支付'
        : '支付宝购买'
  return (
    <section
      aria-label={reading ? '付费阅读' : '付费下载'}
      className={
        compact
          ? 'flex flex-col items-end gap-2 text-sm'
          : 'not-prose my-6 rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100'
      }
    >
      {state ? (
        <>
          {!compact && (
            <div className="mb-4">
              <h3 className="flex items-center gap-2 text-base font-semibold">
                {!state.unlocked && (
                  <LockKeyhole
                    aria-hidden
                    className="size-4 text-emerald-700 dark:text-emerald-400"
                  />
                )}
                {state.name}
              </h3>
              <p className="mt-1 text-zinc-600 dark:text-zinc-400">
                {reading ? '购买后可阅读全文' : '夸克网盘 · 购买后可重复下载'}
                ，换设备请登录同一账号。
              </p>
            </div>
          )}
          {state.unlocked && state.link ? (
            <div className="flex items-center gap-3">
              <span className="text-emerald-700 dark:text-emerald-400">
                已购买
              </span>
              <Button asChild variant="download" className="min-h-11">
                <a href={state.link} target="_blank" rel="noopener noreferrer">
                  前往下载 <ExternalLink aria-hidden className="size-4" />
                </a>
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {split && (
                <p>
                  单笔限 50 元，分两笔支付 ¥{yuan(state.steps[0] ?? 0)} 和 ¥
                  {yuan(state.steps[1] ?? 0)}，付清后解锁。
                </p>
              )}
              {state.paid > 0 && (
                <>
                  <p role="status">
                    已付第一笔 ¥{yuan(state.paid)}，剩余 ¥
                    {yuan(state.amount - state.paid)}
                  </p>
                  {!state.refunding && (
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      第二笔支付失败可回来续付，或凭订单号联系 hi@reidliao.dev
                      退回首笔。
                    </p>
                  )}
                </>
              )}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <strong className="text-lg tabular-nums">
                  ¥{yuan(state.amount)}
                </strong>
                {state.refunding ? (
                  <span>退款确认中</span>
                ) : !state.steps.length ? (
                  <span>暂不支持，单笔限 50 元</span>
                ) : (
                  <Button
                    variant="download"
                    disabled={busy}
                    className="min-h-11 w-full sm:w-auto"
                    onClick={buy}
                  >
                    {busy ? '正在前往支付宝…' : !user ? '登录后购买' : action}
                  </Button>
                )}
              </div>
              {state.orderId && (
                <div className="text-xs wrap-anywhere text-zinc-600 dark:text-zinc-400">
                  订单号 {state.orderId}
                  {state.pending && (
                    <p role="status">等待支付确认，已付款请勿重复支付。</p>
                  )}
                  <button
                    type="button"
                    className="min-h-9 underline"
                    onClick={() => setRefresh((v) => v + 1)}
                  >
                    刷新订单状态
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        !error && <span role="status">正在加载购买信息…</span>
      )}
      {error && (
        <p role="alert">
          {error}{' '}
          <button
            type="button"
            className="underline"
            onClick={() => setRefresh((v) => v + 1)}
          >
            重试
          </button>
        </p>
      )}
    </section>
  )
}
