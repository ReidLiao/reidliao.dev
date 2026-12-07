'use client'

import React from 'react'

import { ClipboardCheckIcon, ClipboardDataIcon } from '~/assets'
import { ClientOnly } from '~/components/ClientOnly'
import { Commentable } from '~/components/Commentable'
import { Button } from '~/components/shadcn/button'

const DeferredSyntaxHighlighter = React.lazy(
  () => import('./PortableTextCodeSyntax')
)

function PlainCode({ language, code }: { language: string; code: string }) {
  return (
    <pre className={`prismjs language-${language}`}>
      <code className={`language-${language}`}>{code}</code>
    </pre>
  )
}

function CodeSyntaxOnView({
  language,
  code,
}: {
  language: string
  code: string
}) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const [isNearViewport, setIsNearViewport] = React.useState(false)

  React.useEffect(() => {
    const container = containerRef.current
    if (!container) return

    if (!('IntersectionObserver' in window)) {
      setIsNearViewport(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        setIsNearViewport(true)
        observer.disconnect()
      },
      { rootMargin: '320px 0px' }
    )
    observer.observe(container)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={containerRef}>
      {isNearViewport ? (
        <React.Suspense fallback={<PlainCode language={language} code={code} />}>
          <DeferredSyntaxHighlighter language={language} code={code} />
        </React.Suspense>
      ) : (
        <PlainCode language={language} code={code} />
      )}
    </div>
  )
}

export function PortableTextCodeBlock({
  value,
}: {
  value: {
    _key: string
    language: string
    code: string
    filename?: string
  }
}) {
  const [copyFeedback, setCopyFeedback] = React.useState<{ success: boolean } | null>(null)
  const feedbackText = copyFeedback ? (copyFeedback.success ? '已复制' : '复制失败') : ''

  React.useEffect(() => {
    if (!copyFeedback) return
    const timeout = window.setTimeout(() => setCopyFeedback(null), 1800)
    return () => window.clearTimeout(timeout)
  }, [copyFeedback])

  async function onClickCopy() {
    try {
      await navigator.clipboard.writeText(value.code)
      setCopyFeedback({ success: true })
    } catch {
      setCopyFeedback({ success: false })
    }
  }

  return (
    <div
      data-blockid={value._key}
      data-filename={value.filename}
      className="article-code-block group relative my-6 max-w-full min-w-0 overflow-hidden rounded-2xl border border-zinc-300 bg-zinc-100 dark:border-zinc-700/50 dark:bg-zinc-900/60 md:rounded-3xl"
    >
      <ClientOnly>
        <Commentable className="z-30" blockId={value._key} />
      </ClientOnly>

      <div className="flex items-center gap-2 border-b border-zinc-300 py-2 pr-2 pl-3 dark:border-zinc-700/50 sm:pr-3 sm:pl-4">
        {value.filename ? (
          <span className="min-w-0 truncate font-mono text-xs font-medium text-emerald-700 dark:text-emerald-300">
            {value.filename}
          </span>
        ) : (
          <span className="font-mono text-[11px] tracking-wide text-zinc-600 dark:text-zinc-400">
            {value.language || 'code'}
          </span>
        )}
        <div className="flex-1" />
        <Button
          variant="ghost"
          className="-my-1 -mr-1 h-11 w-24 shrink-0 gap-1.5 px-2 text-xs"
          onClick={onClickCopy}
          aria-label="复制代码"
        >
          {copyFeedback?.success ? (
            <ClipboardCheckIcon aria-hidden="true" className="size-4" />
          ) : (
            <ClipboardDataIcon aria-hidden="true" className="size-4" />
          )}
          {feedbackText || '复制'}
        </Button>
        <span role="status" className="sr-only">{feedbackText}</span>
      </div>

      <CodeSyntaxOnView language={value.language} code={value.code} />
    </div>
  )
}
