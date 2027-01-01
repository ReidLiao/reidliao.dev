'use client'

import { useTheme } from 'next-themes'
import { Toaster } from 'sonner'

export function DonationToaster() {
  const { resolvedTheme } = useTheme()

  return (
    <Toaster
      theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
      position="bottom-center"
      containerAriaLabel="捐赠操作提示"
      className="[--normal-bg:var(--color-white)] [--normal-border:var(--color-zinc-200)] [--normal-text:var(--color-zinc-900)] dark:[--normal-bg:var(--color-zinc-900)] dark:[--normal-border:var(--color-zinc-700)] dark:[--normal-text:var(--color-zinc-100)]"
    />
  )
}
