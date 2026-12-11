import type { ReactNode } from 'react'
import Balancer from 'react-wrap-balancer'

export const pageHeaderContainerClassName = 'mt-16 sm:mt-24'

type PageHeaderProps = {
  title: string
  description?: ReactNode
  descriptionLead?: string
  pagePath?: string
  titleAccessory?: ReactNode
}

export function PageHeader({ title, description, descriptionLead, pagePath, titleAccessory }: PageHeaderProps) {
  return (
    <header className="relative max-w-2xl">
      {pagePath ? (
        <p className="absolute bottom-full left-0 mb-2 font-mono text-sm text-zinc-500 dark:text-zinc-400">
          {pagePath}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <h1 className="text-4xl font-bold tracking-tight text-zinc-800 dark:text-zinc-100 sm:text-5xl">
          {title}
        </h1>
        {titleAccessory}
      </div>
      {description ? (
        <p className="my-6 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
          {descriptionLead ? (
            <span className="mb-2 block font-medium text-zinc-800 dark:text-zinc-100">{descriptionLead}</span>
          ) : null}
          <Balancer>{description}</Balancer>
        </p>
      ) : null}
    </header>
  )
}
