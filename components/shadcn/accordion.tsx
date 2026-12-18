'use client'

import * as AccordionPrimitive from '@radix-ui/react-accordion'
import { ChevronDown } from 'lucide-react'

import { cn } from '~/lib/utils'

export type AccordionEntry = {
  _key?: string
  title: React.ReactNode
  content: string
}

export function Accordion({
  items,
  className,
  triggerClassName,
}: {
  items: AccordionEntry[]
  className?: string
  triggerClassName?: string
}) {
  return (
    <AccordionPrimitive.Root data-slot="accordion" type="multiple" className={cn('my-6 w-full', className)}>
      {items.map((item, index) => (
        <AccordionPrimitive.Item
          data-slot="accordion-item"
          key={item._key || index}
          value={item._key || `item-${index}`}
          className="border-b border-zinc-200 last:border-b-0 dark:border-zinc-700"
        >
          <AccordionPrimitive.Header className="flex">
            <AccordionPrimitive.Trigger
              data-slot="accordion-trigger"
              className={cn(
                'flex min-h-11 flex-1 items-center justify-between gap-4 py-3 text-left text-sm font-semibold text-zinc-800 transition-colors hover:text-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-700/70 focus-visible:outline-none dark:text-zinc-100 dark:hover:text-emerald-400 dark:focus-visible:ring-emerald-400/70 [&[data-state=open]>svg]:rotate-180',
                triggerClassName
              )}
            >
              {item.title}
              <ChevronDown
                aria-hidden="true"
                className="size-4 shrink-0 text-zinc-500 motion-safe:transition-transform dark:text-zinc-400"
              />
            </AccordionPrimitive.Trigger>
          </AccordionPrimitive.Header>
          <AccordionPrimitive.Content data-slot="accordion-content" className="overflow-hidden motion-safe:data-[state=open]:animate-[accordion-expand_180ms_ease-out] motion-safe:data-[state=closed]:animate-[accordion-collapse_180ms_ease-in]">
            <div className="pb-4 text-sm leading-relaxed whitespace-pre-line text-zinc-600 dark:text-zinc-400">
              {item.content}
            </div>
          </AccordionPrimitive.Content>
        </AccordionPrimitive.Item>
      ))}
    </AccordionPrimitive.Root>
  )
}
