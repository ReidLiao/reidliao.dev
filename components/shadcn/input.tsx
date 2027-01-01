import * as React from 'react'

import { cn } from '~/lib/utils'

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        'flex h-11 w-full rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm text-zinc-900 outline-hidden transition-[border-color,box-shadow,background-color] placeholder:text-zinc-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20 aria-invalid:border-rose-600 aria-invalid:focus:border-rose-600 aria-invalid:focus:ring-rose-600/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-400/75 dark:focus:border-emerald-400 dark:focus:ring-emerald-400/20 dark:aria-invalid:border-rose-400 dark:aria-invalid:focus:border-rose-400 dark:aria-invalid:focus:ring-rose-400/20',
        className
      )}
      {...props}
    />
  )
)
Input.displayName = 'Input'

export { Input }
