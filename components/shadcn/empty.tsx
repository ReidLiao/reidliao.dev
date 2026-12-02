import type { ComponentProps } from 'react'

import { cn } from '~/lib/utils'

export function Empty({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="empty" className={cn('flex min-w-0 flex-col items-center justify-center gap-6 rounded-xl border-dashed p-6 text-center text-balance md:p-12', className)} {...props} />
  )
}

export function EmptyHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="empty-header" className={cn('flex max-w-sm flex-col items-center gap-2', className)} {...props} />
}

export function EmptyMedia({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="empty-icon" data-variant="icon" className={cn('mb-2 flex size-10 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300', className)} {...props} />
  )
}

export function EmptyTitle({ className, ...props }: ComponentProps<'h3'>) {
  return <h3 data-slot="empty-title" className={cn('text-sm font-semibold text-zinc-900 dark:text-zinc-100', className)} {...props} />
}

export function EmptyDescription({ className, ...props }: ComponentProps<'p'>) {
  return <p data-slot="empty-description" className={cn('text-sm leading-relaxed text-zinc-600 dark:text-zinc-400', className)} {...props} />
}
