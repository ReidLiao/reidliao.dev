import type { ComponentProps } from 'react'

import { cn } from '~/lib/utils'

export function FieldGroup({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="field-group" className={cn('flex w-full flex-col gap-6', className)} {...props} />
}

export function Field({ className, ...props }: ComponentProps<'div'>) {
  return <div role="group" data-slot="field" className={cn('flex w-full flex-col gap-2', className)} {...props} />
}

export function FieldLabel({ className, ...props }: ComponentProps<'label'>) {
  return (
    <label
      data-slot="field-label"
      className={cn('flex w-fit items-center gap-2 text-sm leading-snug font-medium text-zinc-800 dark:text-zinc-200', className)}
      {...props}
    />
  )
}

export function FieldDescription({ className, ...props }: ComponentProps<'p'>) {
  return (
    <p
      data-slot="field-description"
      className={cn('text-xs leading-relaxed text-zinc-600 dark:text-zinc-400', className)}
      {...props}
    />
  )
}

export function FieldError({ className, errors, ...props }: ComponentProps<'div'> & {
  errors?: Array<{ message?: string } | undefined>
}) {
  const messages = [...new Set(errors?.flatMap((error) => error?.message ? [error.message] : []))]
  if (!messages.length) return null

  return (
    <div role="alert" data-slot="field-error" className={cn('text-sm leading-relaxed text-rose-700 dark:text-rose-300', className)} {...props}>
      {messages.length === 1 ? messages[0] : (
        <ul className="list-disc space-y-1 pl-4">
          {messages.map((message) => <li key={message}>{message}</li>)}
        </ul>
      )}
    </div>
  )
}
