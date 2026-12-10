'use client'

import { ChevronDown, Download } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

import { Alert, AlertTitle } from '~/components/shadcn/alert'
import { Button } from '~/components/shadcn/button'
import { cn } from '~/lib/utils'

export function ResourceDownloadTips({ tips }: { tips: string[] }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <Alert
      variant="info"
      aria-labelledby="download-tips-title"
      className="mt-3 border-zinc-200 border-l-2 border-l-emerald-700! bg-white text-sm leading-relaxed sm:mt-5 dark:border-zinc-800 dark:border-l-emerald-400! dark:bg-zinc-900"
    >
      <div className="mb-2 flex items-center justify-between gap-3">
        <AlertTitle id="download-tips-title" className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
          <Download aria-hidden="true" className="size-4 shrink-0" />
          下载提示
        </AlertTitle>
        {tips.length > 0 ? (
          <Button
            variant="ghost"
            className="-my-2 -mr-2 min-h-11 gap-1 px-2 text-xs text-zinc-600 sm:hidden dark:text-zinc-300"
            aria-expanded={expanded}
            aria-controls="download-tips-list"
            onClick={() => setExpanded((previous) => !previous)}
          >
            {expanded ? '收起提示' : '展开提示'}
            <ChevronDown
              aria-hidden="true"
              className={cn('size-4 motion-safe:transition-transform', expanded && 'rotate-180')}
            />
          </Button>
        ) : null}
      </div>
      <ol id="download-tips-list" className="list-decimal space-y-1.5 pl-5 text-zinc-700 marker:font-bold dark:text-zinc-300">
        <li>
          资源通过夸克网盘分享，本站不托管文件。关于分发方式的说明，请查看
          <Link
            href="/about#download-strategy"
            className="font-medium text-emerald-700 underline underline-offset-4 dark:text-emerald-400"
          >
            下载策略
          </Link>。
        </li>
        {tips.map((tip, index) => (
          <li key={`${index}-${tip}`} className={expanded ? undefined : 'hidden sm:list-item'}>
            {tip}
          </li>
        ))}
      </ol>
    </Alert>
  )
}
