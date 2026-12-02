'use client'

import * as TabsPrimitive from '@radix-ui/react-tabs'

export type PortableTextTab = { title: string; content: string }

export function PortableTextTabsOfficial({
  tabs,
}: {
  tabs: PortableTextTab[]
}) {
  if (!tabs.length) return null

  return (
    <TabsPrimitive.Root data-slot="tabs" defaultValue="tab-0" className="my-6 w-full">
      <TabsPrimitive.List
        data-slot="tabs-list"
        aria-label="内容标签"
        className="flex w-full gap-1 overflow-x-auto rounded-t-xl border border-b-0 border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-800 dark:bg-zinc-950/50"
      >
        {tabs.map((tab, index) => (
          <TabsPrimitive.Trigger
            data-slot="tabs-trigger"
            key={`${tab.title}-${index}`}
            value={`tab-${index}`}
            className="min-h-10 shrink-0 rounded-lg px-3 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-emerald-700/70 focus-visible:outline-none data-[state=active]:bg-white data-[state=active]:text-emerald-700 data-[state=active]:shadow-sm dark:text-zinc-400 dark:hover:text-zinc-100 dark:focus-visible:ring-emerald-400/70 dark:data-[state=active]:bg-zinc-800 dark:data-[state=active]:text-emerald-400"
          >
            {tab.title}
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>
      {tabs.map((tab, index) => (
        <TabsPrimitive.Content
          data-slot="tabs-content"
          key={`${tab.title}-content-${index}`}
          value={`tab-${index}`}
          className="rounded-b-xl border border-zinc-200 p-4 text-sm leading-relaxed whitespace-pre-line text-zinc-700 focus-visible:ring-2 focus-visible:ring-emerald-700/70 focus-visible:outline-none dark:border-zinc-800 dark:text-zinc-300 dark:focus-visible:ring-emerald-400/70"
        >
          {tab.content}
        </TabsPrimitive.Content>
      ))}
    </TabsPrimitive.Root>
  )
}
