'use client'

import type { ReactElement } from 'react'

import { Tooltip } from '~/components/ui/Tooltip'

export function FloatingButtonTooltip({ children, label }: { children: ReactElement; label: string }) {
  return (
    <Tooltip.Provider disableHoverableContent delayDuration={200}>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content side="left" sideOffset={8}>
            {label}
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  )
}
