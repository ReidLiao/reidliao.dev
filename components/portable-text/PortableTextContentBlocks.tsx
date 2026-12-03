import { type PortableTextComponentProps } from '@portabletext/react'

import { PortableTextTabsOfficial } from './PortableTextTabsOfficial'

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object'
    ? (value as Record<string, unknown>)
    : null
}

function asText(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function asRecords(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value)
    ? value.filter((item): item is Record<string, unknown> =>
        Boolean(asRecord(item))
      )
    : []
}

export function PortableTextTabs({
  value,
}: PortableTextComponentProps<unknown>) {
  const block = asRecord(value)
  const tabs = asRecords(block?.tabs)
    .map((tab) => ({
      title: asText(tab.title),
      content: asText(tab.content),
    }))
    .filter((tab) => Boolean(tab.title))

  return tabs.length ? <PortableTextTabsOfficial tabs={tabs} /> : null
}
