'use client'

import { Check, Copy } from 'lucide-react'
import React from 'react'

import { Button } from '~/components/shadcn/button'
import { cn } from '~/lib/utils'

export type SiteExchangeInfoProps = {
  siteInfo: {
    name: string
    url: string
    avatar: string
    description: string
  }
}

type CopyKey = 'name' | 'url' | 'avatar' | 'description' | 'all'

const copiedLabelMap: Record<CopyKey, string> = {
  name: '站点名称',
  url: '站点地址',
  avatar: '站点图标',
  description: '站点简介',
  all: '本站全部互换信息',
}

export function SiteExchangeInfo({ siteInfo }: SiteExchangeInfoProps) {
  const [copiedKey, setCopiedKey] = React.useState<CopyKey | null>(null)
  const [manualCopyText, setManualCopyText] = React.useState('')
  const timerRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  const rows: ReadonlyArray<{
    key: Exclude<CopyKey, 'all'>
    label: string
    value: string
    mono?: boolean
  }> = [
    { key: 'name', label: '站点名称', value: siteInfo.name },
    { key: 'url', label: '站点地址', value: siteInfo.url, mono: true },
    { key: 'avatar', label: '站点图标', value: siteInfo.avatar, mono: true },
    { key: 'description', label: '站点简介', value: siteInfo.description },
  ]

  const allText = [
    `站点名称：${siteInfo.name}`,
    `站点地址：${siteInfo.url}`,
    `站点图标：${siteInfo.avatar}`,
    `站点简介：${siteInfo.description}`,
  ].join('\n')

  async function handleCopy(key: CopyKey, text: string) {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
    setManualCopyText('')

    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      timerRef.current = window.setTimeout(() => {
        setCopiedKey(null)
        timerRef.current = null
      }, 2400)
    } catch {
      setCopiedKey(null)
      setManualCopyText(text)
    }
  }

  return (
    <div>
      <dl className="mt-3 space-y-2">
        {rows.map((row) => {
          const isCopied = copiedKey === row.key
          return (
            <div
              key={row.key}
              className="flex items-start justify-between gap-2.5 rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-2.5 dark:border-zinc-800 dark:bg-zinc-950/40"
            >
              <div className="min-w-0 flex-1">
                <dt className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {row.label}
                </dt>
                <dd
                  translate={row.mono ? 'no' : undefined}
                  className={cn(
                    'mt-0.5 select-all leading-relaxed text-zinc-900 dark:text-zinc-100',
                    row.mono
                      ? 'break-all font-mono text-[11px]'
                      : 'text-xs text-pretty'
                  )}
                >
                  {row.value}
                </dd>
              </div>

              <button
                type="button"
                onClick={() => void handleCopy(row.key, row.value)}
                aria-label={`复制${row.label}`}
                className={cn(
                  'inline-flex min-h-11 min-w-11 shrink-0 touch-manipulation items-center justify-center gap-1 rounded-lg border px-2.5 text-xs font-medium transition-colors sm:min-h-9 sm:min-w-0',
                  isCopied
                    ? 'border-emerald-700/40 bg-emerald-700/10 text-emerald-700 dark:border-emerald-400/40 dark:bg-emerald-400/15 dark:text-emerald-300'
                    : 'border-zinc-200 bg-white text-zinc-700 hover:border-emerald-700/45 hover:text-emerald-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-emerald-400/45 dark:hover:text-emerald-400'
                )}
              >
                {isCopied ? (
                  <>
                    <Check aria-hidden="true" className="size-3.5 shrink-0" />
                    <span>已复制</span>
                  </>
                ) : (
                  <>
                    <Copy aria-hidden="true" className="size-3.5 shrink-0" />
                    <span>复制</span>
                  </>
                )}
              </button>
            </div>
          )
        })}
      </dl>

      <Button
        type="button"
        variant="outline"
        onClick={() => void handleCopy('all', allText)}
        className={cn(
          'mt-3 min-h-11 w-full touch-manipulation rounded-xl text-xs sm:min-h-10',
          copiedKey === 'all' &&
            'border-emerald-700/40 bg-emerald-700/10 text-emerald-700 hover:bg-emerald-700/15 hover:text-emerald-800 dark:border-emerald-400/40 dark:bg-emerald-400/15 dark:text-emerald-300 dark:hover:bg-emerald-400/20 dark:hover:text-emerald-200'
        )}
      >
        {copiedKey === 'all' ? (
          <>
            <Check aria-hidden="true" className="size-3.5 shrink-0" />
            <span>已复制全部信息</span>
          </>
        ) : (
          <>
            <Copy aria-hidden="true" className="size-3.5 shrink-0" />
            <span>一键复制全部文本</span>
          </>
        )}
      </Button>

      <span role="status" aria-live="polite" className="sr-only">
        {copiedKey
          ? `已复制${copiedLabelMap[copiedKey]}`
          : manualCopyText
            ? '无法自动写入剪贴板，请手动选中下方内容复制'
            : ''}
      </span>

      {manualCopyText ? (
        <div
          role="alert"
          className="mt-3 space-y-2 rounded-xl border border-rose-600/30 bg-rose-500/5 p-3 text-xs text-rose-700 dark:border-rose-400/30 dark:bg-rose-400/5 dark:text-rose-300"
        >
          <p>无法自动写入剪贴板，请手动全选下方内容复制：</p>
          <textarea
            readOnly
            rows={4}
            aria-label="本站互换信息待复制文本"
            value={manualCopyText}
            onFocus={(event) => event.target.select()}
            className="w-full rounded-lg border border-zinc-300 bg-white p-2 font-mono text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>
      ) : null}
    </div>
  )
}
