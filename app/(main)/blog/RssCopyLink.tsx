'use client'

import { Check, Copy } from 'lucide-react'
import React from 'react'

import { AtomIcon } from '~/assets'

type CopyStatus = 'idle' | 'copied' | 'error'

function fallbackCopyText(text: string): boolean {
  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    textarea.style.pointerEvents = 'none'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    return ok
  } catch {
    return false
  }
}

export function RssCopyLink({
  feedUrl = 'https://reidliao.dev/feed.xml',
}: {
  feedUrl?: string
}) {
  const [status, setStatus] = React.useState<CopyStatus>('idle')
  const timerRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  const scheduleReset = React.useCallback((delayMs: number) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
    }
    timerRef.current = window.setTimeout(() => {
      setStatus('idle')
      timerRef.current = null
    }, delayMs)
  }, [])

  const handleCopy = async () => {
    let copied = false
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(feedUrl)
        copied = true
      } catch {
        copied = fallbackCopyText(feedUrl)
      }
    } else {
      copied = fallbackCopyText(feedUrl)
    }

    if (copied) {
      setStatus('copied')
      scheduleReset(2200)
    } else {
      setStatus('error')
      scheduleReset(4000)
    }
  }

  return (
    <div className="inline-flex flex-wrap items-center gap-2">
      <div className="inline-flex items-center rounded-full border border-zinc-200/90 bg-white/85 transition-colors focus-within:border-emerald-700/50 dark:border-zinc-800 dark:bg-zinc-900/60 dark:focus-within:border-emerald-400/50">
        <a
          href="/feed.xml"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-l-full px-3.5 text-sm font-medium text-zinc-700 transition-colors hover:text-emerald-700 sm:min-h-9 dark:text-zinc-300 dark:hover:text-emerald-400"
        >
          <AtomIcon
            aria-hidden="true"
            className="size-4 shrink-0 text-emerald-700 dark:text-emerald-400"
          />
          <span>
            <span translate="no">RSS</span> 订阅
          </span>
        </a>
        <span
          aria-hidden="true"
          className="h-4 w-px bg-zinc-200 dark:bg-zinc-800"
        />
        <button
          type="button"
          onClick={handleCopy}
          aria-label={
            status === 'copied'
              ? '已复制 RSS 订阅地址'
              : '复制地址（RSS 订阅链接）'
          }
          className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-r-full px-3 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-emerald-700 sm:min-h-9 dark:text-zinc-400 dark:hover:bg-zinc-800/80 dark:hover:text-emerald-400"
        >
          {status === 'copied' ? (
            <>
              <Check
                aria-hidden="true"
                className="size-3.5 shrink-0 text-emerald-700 dark:text-emerald-400"
              />
              <span className="text-emerald-700 dark:text-emerald-400">
                已复制
              </span>
            </>
          ) : (
            <>
              <Copy aria-hidden="true" className="size-3.5 shrink-0" />
              <span>复制地址</span>
            </>
          )}
        </button>
      </div>

      <span role="status" aria-live="polite" className="sr-only">
        {status === 'copied'
          ? 'RSS 订阅地址已复制到剪贴板'
          : status === 'error'
            ? '自动复制失败，请右键左侧 RSS 订阅链接手动复制'
            : ''}
      </span>

      {status === 'error' ? (
        <span className="text-xs text-orange-700 dark:text-orange-300">
          复制失败，可右键「<span translate="no">RSS</span> 订阅」复制链接
        </span>
      ) : null}
    </div>
  )
}
