'use client'

import { Check, ExternalLink, LockKeyhole } from 'lucide-react'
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

export function PurchaseBlock({
  source,
  resourceName,
}: {
  source: Source
  resourceName?: string
}) {
  const { user, restoringSession } = useSiteAuth()
  const key = [source.id, source.product, source.kind, user?.id].join(':')
  const compact = source.kind === 'resource'
  const anchorId = compact ? 'buy-' + source.id : 'buy-' + source.product

  return (
    <div id={anchorId} className="w-full scroll-mt-24">
      {restoringSession ? (
        compact ? (
          <div
            role="status"
            className="flex h-11 w-full animate-pulse items-center rounded-xl border border-zinc-200/80 bg-zinc-100/70 px-3 text-xs text-zinc-500 motion-reduce:animate-none dark:border-zinc-800 dark:bg-zinc-800/60 dark:text-zinc-400"
          >
            正在确认账号…
          </div>
        ) : (
          <span role="status">正在确认账号…</span>
        )
      ) : (
        <Purchase key={key} source={source} resourceName={resourceName} />
      )}
    </div>
  )
}

function Purchase({
  source,
  resourceName,
}: {
  source: Source
  resourceName?: string
}) {
  const { user, signIn } = useSiteAuth()
  const [state, setState] = useState<State | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [refresh, setRefresh] = useState(0)
  const params = new URLSearchParams(source).toString()
  const compact = source.kind === 'resource'
  const reading = source.kind === 'article'
  const benefits = reading
    ? ['购买后立即阅读全文', '换设备登录同一账号即可', '永久有效，随时回看']
    : ['夸克网盘交付', '购买后立即解锁，可重复下载', '换设备登录同一账号即可']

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
  const paymentColumn =
    'flex min-w-0 flex-col items-start gap-2 bg-zinc-100/80 p-6 sm:col-start-2 sm:row-start-1 sm:row-span-2 sm:border-l sm:border-zinc-200 dark:bg-zinc-800/50 dark:sm:border-zinc-800'
  const sectionLabel = resourceName
    ? `付费下载：${resourceName}`
    : reading
      ? '付费阅读'
      : '付费下载'

  return (
    <section
      aria-label={sectionLabel}
      className={
        compact
          ? 'flex w-full flex-col gap-2.5 text-sm'
          : 'not-prose my-6 max-w-xl overflow-hidden rounded-[18px] border border-zinc-200 bg-white text-sm leading-relaxed text-zinc-800 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-100'
      }
    >
      {state ? (
        <>
          <div
            className={
              compact
                ? 'flex w-full flex-col gap-2.5'
                : 'grid sm:grid-cols-[minmax(0,1fr)_216px]'
            }
          >
            {!compact && (
              <div
                className={`min-w-0 space-y-3 p-6 ${state.unlocked ? '' : 'pl-12'}`}
              >
                <h3 className="relative text-base leading-snug font-semibold wrap-anywhere">
                  {!state.unlocked && (
                    <LockKeyhole
                      aria-hidden
                      className="absolute top-1 -left-6 size-4 text-zinc-900 dark:text-zinc-200"
                    />
                  )}
                  {state.name}
                  {!reading && (
                    <span className="ml-2 inline-flex rounded border border-zinc-200 px-1.5 py-0.5 align-middle text-xs leading-tight font-normal whitespace-nowrap text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
                      付费下载
                    </span>
                  )}
                </h3>
                <ul className="grid gap-2 text-[13px] text-zinc-600 dark:text-zinc-400">
                  {benefits.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-1.5">
                      <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                        <Check aria-hidden="true" className="size-3" />
                      </span>
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {state.unlocked && state.link ? (
              <div
                className={
                  compact
                    ? 'flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between'
                    : paymentColumn
                }
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 sm:text-sm dark:text-emerald-400">
                  <Check aria-hidden="true" className="size-4 shrink-0" />
                  {compact ? '已购买 · 可重复下载' : '已购买'}
                </span>
                <Button
                  asChild
                  variant="download"
                  className={
                    compact
                      ? 'min-h-11 w-full touch-manipulation sm:min-h-9 sm:w-auto'
                      : 'min-h-11'
                  }
                >
                  <a
                    href={state.link}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    前往下载 <ExternalLink aria-hidden="true" className="size-4" />
                  </a>
                </Button>
              </div>
            ) : (
              <div
                className={
                  compact
                    ? 'flex w-full flex-col gap-2'
                    : paymentColumn
                }
              >
                <div
                  className={
                    compact
                      ? 'flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between'
                      : 'contents'
                  }
                >
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <strong
                      className={
                        compact
                          ? 'text-lg font-bold tabular-nums text-zinc-900 dark:text-zinc-100'
                          : 'text-[32px] leading-tight font-bold tabular-nums'
                      }
                    >
                      ¥{yuan(state.amount)}
                    </strong>
                    <span className="text-xs text-zinc-600 dark:text-zinc-400">
                      / 一次性
                    </span>
                  </div>
                  {state.refunding ? (
                    <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                      退款确认中
                    </span>
                  ) : !state.steps.length ? (
                    <span className="text-xs text-zinc-600 dark:text-zinc-400">
                      暂不支持，单笔限 50 元
                    </span>
                  ) : (
                    <>
                      <Button
                        variant="download"
                        disabled={busy}
                        className={
                          compact
                            ? 'min-h-11 w-full touch-manipulation rounded-lg sm:min-h-9 sm:w-auto'
                            : 'h-auto min-h-11 w-full justify-between rounded-xl bg-zinc-950 px-3 text-left whitespace-normal text-white hover:bg-zinc-800 active:bg-zinc-900 active:text-white dark:bg-zinc-950 dark:text-white dark:ring-1 dark:ring-zinc-700 dark:hover:bg-zinc-800 dark:active:bg-zinc-900 dark:active:text-white'
                        }
                        onClick={buy}
                      >
                        {busy ? '正在前往支付宝…' : !user ? '登录后购买' : action}
                        <span aria-hidden="true">→</span>
                      </Button>
                      {!compact && (
                        <span className="flex w-full items-center justify-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-3 shrink-0 fill-zinc-800 dark:fill-zinc-300">
                            <path d="M19.695 15.07c3.426 1.158 4.203 1.22 4.203 1.22V3.846c0-2.124-1.705-3.845-3.81-3.845H3.914C1.808.001.102 1.722.102 3.846v16.31c0 2.123 1.706 3.845 3.813 3.845h16.173c2.105 0 3.81-1.722 3.81-3.845v-.157s-6.19-2.602-9.315-4.119c-2.096 2.602-4.8 4.181-7.607 4.181-4.75 0-6.361-4.19-4.112-6.949.49-.602 1.324-1.175 2.617-1.497 2.025-.502 5.247.313 8.266 1.317a16.796 16.796 0 0 0 1.341-3.302H5.781v-.952h4.799V6.975H4.77v-.953h5.81V3.591s0-.409.411-.409h2.347v2.84h5.744v.951h-5.744v1.704h4.69a19.453 19.453 0 0 1-1.986 5.06c1.424.52 2.702 1.011 3.654 1.333m-13.81-2.032c-.596.06-1.71.325-2.321.869-1.83 1.608-.735 4.55 2.968 4.55 2.151 0 4.301-1.388 5.99-3.61-2.403-1.182-4.438-2.028-6.637-1.809" />
                          </svg>
                          支付宝安全支付
                        </span>
                      )}
                    </>
                  )}
                </div>
                {compact && !state.refunding && state.steps.length > 0 ? (
                  <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                    夸克网盘交付 · 登录后跨设备可重复下载 · 支付宝支付
                  </p>
                ) : null}
              </div>
            )}
            {!(state.unlocked && state.link) &&
              (split || state.paid > 0 || state.orderId) && (
                <div
                  className={
                    compact
                      ? 'flex w-full flex-col gap-1.5 rounded-xl border border-zinc-200/80 bg-zinc-50/80 p-3 text-xs leading-relaxed text-zinc-600 dark:border-zinc-800 dark:bg-zinc-800/40 dark:text-zinc-400'
                      : `flex flex-col gap-2 px-6 pb-6 sm:col-start-1 ${state.unlocked ? '' : 'pl-12'}`
                  }
                >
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
                          第二笔支付失败可回来续付，或凭订单号联系
                          hi@reidliao.dev 退回首笔。
                        </p>
                      )}
                    </>
                  )}
                  {state.orderId && (
                    <div className="text-xs wrap-anywhere text-zinc-600 dark:text-zinc-400">
                      订单号 {state.orderId}
                      {state.pending && (
                        <p role="status">等待支付确认，已付款请勿重复支付。</p>
                      )}
                      <button
                        type="button"
                        className="inline-flex min-h-11 touch-manipulation items-center font-medium text-emerald-700 underline underline-offset-4 hover:text-emerald-800 sm:min-h-9 dark:text-emerald-400 dark:hover:text-emerald-300"
                        onClick={() => setRefresh((v) => v + 1)}
                      >
                        刷新订单状态
                      </button>
                    </div>
                  )}
                </div>
              )}
          </div>
        </>
      ) : (
        !error && (
          compact ? (
            <div
              role="status"
              className="flex h-11 w-full animate-pulse items-center rounded-xl border border-zinc-200/80 bg-zinc-100/70 px-3 text-xs text-zinc-500 motion-reduce:animate-none dark:border-zinc-800 dark:bg-zinc-800/60 dark:text-zinc-400"
            >
              正在加载购买信息…
            </div>
          ) : (
            <span role="status" className="block p-6">
              正在加载购买信息…
            </span>
          )
        )
      )}
      {error && (
        <p
          role="alert"
          className={
            compact
              ? 'flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-rose-700 dark:text-rose-300'
              : 'p-6'
          }
        >
          <span>{error}</span>
          <button
            type="button"
            className="inline-flex min-h-11 touch-manipulation items-center font-medium underline underline-offset-4 sm:min-h-9"
            onClick={() => setRefresh((v) => v + 1)}
          >
            重试
          </button>
        </p>
      )}
    </section>
  )
}
