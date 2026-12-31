'use client'

import * as SelectPrimitive from '@radix-ui/react-select'
import { Check, ChevronDown, ChevronUp } from 'lucide-react'

import { cn } from '~/lib/utils'

const fieldClassName =
  'flex min-h-11 w-full min-w-0 items-center justify-between gap-2 rounded-lg border border-zinc-300 bg-white px-3 text-left text-sm font-medium text-zinc-800 transition focus-visible:border-emerald-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus-visible:border-emerald-400'

export function DownloadFileSelect({
  selected,
  options,
  onSelect,
  triggerClassName,
}: {
  selected: number
  options: string[]
  onSelect: (index: number) => void
  triggerClassName?: string
}) {
  const triggerClass = cn(fieldClassName, triggerClassName)

  if (options.length === 1) {
    return (
      <div className={triggerClass}>
        <span className="min-w-0 wrap-anywhere">{options[0]}</span>
      </div>
    )
  }

  return (
    <SelectPrimitive.Root value={String(selected)} onValueChange={(value) => onSelect(Number(value))}>
      <SelectPrimitive.Trigger
        aria-label="选择下载文件"
        data-slot="select-trigger"
        className={triggerClass}
      >
        <span className="min-w-0 truncate">
          <SelectPrimitive.Value data-slot="select-value">{options[selected]}</SelectPrimitive.Value>
        </span>
        <SelectPrimitive.Icon asChild>
          <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-zinc-500 dark:text-zinc-400" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          align="start"
          sideOffset={4}
          collisionPadding={12}
          data-slot="select-content"
          className="z-50 max-h-(--radix-select-content-available-height) max-w-(--radix-select-content-available-width) min-w-(--radix-select-trigger-width) overflow-hidden rounded-lg border border-zinc-200 bg-white text-zinc-900 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        >
          <SelectPrimitive.ScrollUpButton className="flex items-center justify-center py-1">
            <ChevronUp aria-hidden="true" className="size-4" />
          </SelectPrimitive.ScrollUpButton>
          <SelectPrimitive.Viewport className="p-1">
            {options.map((option, index) => (
              <SelectPrimitive.Item
                key={index}
                value={String(index)}
                data-slot="select-item"
                className="relative flex min-h-11 cursor-default items-center rounded-md py-2 pr-8 pl-2 text-sm wrap-anywhere outline-hidden select-none data-highlighted:bg-zinc-100 data-[state=checked]:text-emerald-700 dark:data-highlighted:bg-zinc-800 dark:data-[state=checked]:text-emerald-400"
              >
                <SelectPrimitive.ItemText>{option}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator className="absolute right-2 inline-flex items-center">
                  <Check aria-hidden="true" className="size-4" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
          <SelectPrimitive.ScrollDownButton className="flex items-center justify-center py-1">
            <ChevronDown aria-hidden="true" className="size-4" />
          </SelectPrimitive.ScrollDownButton>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
}
