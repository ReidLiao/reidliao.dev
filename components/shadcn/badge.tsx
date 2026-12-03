import * as React from 'react'

import { cn } from '~/lib/utils'

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'outline' | 'offer' | 'version'
}

function Badge({
  className,
  variant = 'default',
  ...props
}: BadgeProps) {
  const variants = {
    default:
      'border-transparent bg-emerald-700/10 text-emerald-700 ring-emerald-700/20 dark:bg-emerald-400/10 dark:text-emerald-400 dark:ring-emerald-400/20',
    secondary:
      'border-transparent bg-zinc-100 text-zinc-600 ring-zinc-900/5 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-white/10',
    outline:
      'border-zinc-200 bg-transparent text-zinc-600 ring-transparent dark:border-zinc-700 dark:text-zinc-300',
    offer:
      'border-transparent bg-orange-500/10 text-orange-700 ring-orange-500/20 dark:bg-orange-400/10 dark:text-orange-300 dark:ring-orange-400/20',
    version:
      'border-transparent bg-zinc-800 text-white ring-zinc-900/15 dark:bg-zinc-700 dark:text-zinc-100 dark:ring-white/15',
  }

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ring-1 transition-colors',
        variants[variant],
        className
      )}
      {...props}
    />
  )
}

export { Badge }
