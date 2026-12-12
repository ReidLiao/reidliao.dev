import { Slot } from '@radix-ui/react-slot'
import * as React from 'react'

import { buttonBaseStyles, buttonVariantStyles } from '~/components/ui/buttonStyles'
import { cn } from '~/lib/utils'

const buttonVariants = {
  default: buttonVariantStyles.primary,
  secondary: buttonVariantStyles.secondary,
  outline: buttonVariantStyles.outline,
  ghost: buttonVariantStyles.ghost,
  link: buttonVariantStyles.link,
  download:
    'bg-emerald-700 font-semibold text-white hover:bg-emerald-800 active:bg-emerald-900 active:text-white/80 dark:bg-emerald-400 dark:text-zinc-950 dark:hover:bg-emerald-300 dark:active:bg-emerald-400 dark:active:text-zinc-950',
  'accent-outline':
    'border border-emerald-700 text-emerald-700 hover:bg-emerald-700/10 focus-visible:ring-emerald-700 dark:border-emerald-400 dark:text-emerald-400 dark:hover:bg-emerald-400/10 dark:focus-visible:ring-emerald-400',
} as const

const buttonSizes = {
  default: 'h-10 px-4 py-2',
  sm: 'h-8 rounded-full px-3 text-xs',
  icon: 'h-10 w-10 p-0',
  auto: '',
} as const

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
  variant?: keyof typeof buttonVariants
  size?: keyof typeof buttonSizes
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      asChild = false,
      className,
      variant = 'default',
      size = 'default',
      type = 'button',
      ...props
    },
    ref
  ) => {
    const Component = asChild ? Slot : 'button'
    return (
      <Component
        ref={ref}
        type={asChild ? undefined : type}
        className={cn(
          buttonBaseStyles + ' whitespace-nowrap',
          buttonVariants[variant],
          buttonSizes[size],
          className
        )}
        {...props}
      />
    )
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }
