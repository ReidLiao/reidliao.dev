'use client'

import { ChevronDown, Download } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import { Alert } from '~/components/shadcn/alert'
import { cn } from '~/lib/utils'

export function ResourceDownloadTips({ tips }: { tips: string[] }) {
  const [expanded, setExpanded] = React.useState(false)
  const panelId = React.useId()

  return (
    <Alert
      variant="neutral"
      aria-label="下载提示"
      className="mt-6 rounded-2xl px-4 py-3 text-sm leading-relaxed sm:mt-8"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <p className="flex items-start gap-2.5 text-zinc-700 dark:text-zinc-300">
          <Download
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-emerald-700 dark:text-emerald-400"
          />
          <span>
            资源主要通过第三方网盘分享，本站不托管文件，具体渠道见各卡片说明。
          </span>
        </p>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pl-6 sm:shrink-0 sm:pl-0">
          <Link
            href="/about#download-strategy"
            className="inline-flex min-h-11 touch-manipulation items-center rounded-lg px-2 text-xs font-medium text-emerald-700 underline decoration-emerald-700/40 underline-offset-4 transition-colors hover:text-emerald-800 hover:decoration-emerald-800 sm:min-h-9 dark:text-emerald-400 dark:decoration-emerald-400/40 dark:hover:text-emerald-300"
          >
            下载策略
          </Link>

          {tips.length > 0 ? (
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={panelId}
              onClick={() => setExpanded((prev) => !prev)}
              className="inline-flex min-h-11 touch-manipulation items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50/80 px-2.5 text-xs font-medium text-zinc-700 transition-colors hover:border-emerald-700/45 hover:text-emerald-700 sm:min-h-9 dark:border-zinc-700/80 dark:bg-zinc-800/50 dark:text-zinc-300 dark:hover:border-emerald-400/45 dark:hover:text-emerald-400"
            >
              <span className="tabular-nums">
                {expanded ? '收起提示' : `补充提示（${tips.length}）`}
              </span>
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  'size-3.5 shrink-0 transition-transform motion-reduce:transition-none',
                  expanded && 'rotate-180'
                )}
              />
            </button>
          ) : null}
        </div>
      </div>

      {expanded && tips.length > 0 ? (
        <ol
          id={panelId}
          className="mt-3 list-decimal space-y-1.5 border-t border-zinc-200/80 pt-3 pl-5 text-xs leading-relaxed text-zinc-600 marker:font-mono marker:font-medium marker:text-zinc-500 sm:text-sm dark:border-zinc-800/80 dark:text-zinc-400 dark:marker:text-zinc-400"
        >
          {tips.map((tip, index) => (
            <li key={`${index}-${tip}`}>{tip}</li>
          ))}
        </ol>
      ) : null}
    </Alert>
  )
}
