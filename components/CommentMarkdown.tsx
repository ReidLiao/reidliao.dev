'use client'

import * as React from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

import { RichLink } from '~/components/links/RichLink'

export function CommentMarkdown({ children }: { children: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        a: ({ children, href }) => {
          const safeHref = href?.trim() ?? ''
          if (!safeHref || /^(javascript|data|vbscript):/i.test(safeHref)) {
            return <span className="font-medium text-zinc-700 dark:text-zinc-300">{children}</span>
          }
          const rel = !safeHref.startsWith('/') ? 'noreferrer noopener' : undefined
          return (
            <RichLink
              href={safeHref}
              rel={rel}
              className="font-medium text-emerald-700 underline decoration-emerald-700/40 underline-offset-4 transition-colors hover:text-emerald-800 hover:decoration-emerald-800 dark:text-emerald-400 dark:decoration-emerald-400/40 dark:hover:text-emerald-300 dark:hover:decoration-emerald-300"
            >
              {children}
            </RichLink>
          )
        },
        table: ({ children }) => (
          <div className="my-2 overflow-x-auto">
            <table>{children}</table>
          </div>
        ),
      }}
    >
      {children}
    </ReactMarkdown>
  )
}
