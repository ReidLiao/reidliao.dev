import type { ReactNode } from 'react'

import { cn } from '~/lib/utils'

export const pageHeaderContainerClassName = 'mt-16 sm:mt-24'

type PageHeaderProps = {
  title: string
  description?: ReactNode
  descriptionLead?: string
  pagePath?: string
  titleAccessory?: ReactNode
  className?: string
}

export function PageHeader({
  title,
  description,
  descriptionLead,
  pagePath,
  titleAccessory,
  className,
}: PageHeaderProps) {
  return (
    <header className={cn('relative max-w-2xl', className)}>
      {pagePath ? (
        <p className="absolute bottom-full left-0 mb-2 font-mono text-sm text-zinc-500 dark:text-zinc-400">
          {pagePath}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <h1 className="text-4xl font-bold tracking-tight text-balance text-zinc-900 dark:text-zinc-100 sm:text-5xl">
          {title}
        </h1>
        {titleAccessory}
      </div>
      {descriptionLead ? (
        <p className="mt-6 text-base font-medium text-pretty text-zinc-800 dark:text-zinc-100">
          {descriptionLead}
        </p>
      ) : null}
      {description ? (
        <p
          className={
            descriptionLead
              ? 'mt-2 mb-6 text-base leading-relaxed text-pretty text-zinc-600 dark:text-zinc-400'
              : 'my-6 text-base leading-relaxed text-pretty text-zinc-600 dark:text-zinc-400'
          }
        >
          {description}
        </p>
      ) : null}
    </header>
  )
}
