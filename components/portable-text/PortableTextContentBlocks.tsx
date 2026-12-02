import { type PortableTextComponentProps } from '@portabletext/react'
import { type ComponentProps } from 'react'

import { cn } from '~/lib/utils'

import { PortableTextAccordionOfficial } from './PortableTextAccordionOfficial'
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

function Table({ className, ...props }: ComponentProps<'table'>) {
  return (
    <div
      data-slot="table-container"
      className="relative my-6 w-full overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800"
    >
      <table
        data-slot="table"
        className={cn(
          'w-full min-w-max caption-bottom text-left text-sm',
          className
        )}
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: ComponentProps<'thead'>) {
  return (
    <thead
      data-slot="table-header"
      className={cn(
        '[&_tr]:border-b [&_tr]:border-zinc-200 dark:[&_tr]:border-zinc-700',
        className
      )}
      {...props}
    />
  )
}

function TableBody({ className, ...props }: ComponentProps<'tbody'>) {
  return (
    <tbody
      data-slot="table-body"
      className={cn('[&_tr:last-child]:border-0', className)}
      {...props}
    />
  )
}

function TableRow({ className, ...props }: ComponentProps<'tr'>) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        'border-b border-zinc-100 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900/60',
        className
      )}
      {...props}
    />
  )
}

function TableHead({ className, ...props }: ComponentProps<'th'>) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        'h-10 px-3 text-left align-middle font-medium whitespace-nowrap text-zinc-800 dark:text-zinc-100',
        className
      )}
      {...props}
    />
  )
}

function TableCell({ className, ...props }: ComponentProps<'td'>) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        'p-3 align-middle text-zinc-600 dark:text-zinc-300',
        className
      )}
      {...props}
    />
  )
}

function TableCaption({ className, ...props }: ComponentProps<'caption'>) {
  return (
    <caption
      data-slot="table-caption"
      className={cn(
        'caption-top px-3 py-2 text-left text-sm text-zinc-600 dark:text-zinc-400',
        className
      )}
      {...props}
    />
  )
}

export function PortableTextAccordion({
  value,
}: PortableTextComponentProps<unknown>) {
  const block = asRecord(value)
  const items = asRecords(block?.items)
    .map((item) => ({
      _key: asText(item._key),
      title: asText(item.title),
      content: asText(item.content),
    }))
    .filter((item) => item.title && item.content)

  return items.length ? <PortableTextAccordionOfficial items={items} /> : null
}

export function PortableTextTable({
  value,
}: PortableTextComponentProps<unknown>) {
  const block = asRecord(value)
  const headers = Array.isArray(block?.headers) ? block.headers.map(asText) : []
  const rows = asRecords(block?.rows)

  if (!headers.length) return null

  return (
    <Table>
      {asText(block?.caption) ? (
        <TableCaption>{asText(block?.caption)}</TableCaption>
      ) : null}
      <TableHeader>
        <TableRow>
          {headers.map((header, index) => (
            <TableHead key={`${header}-${index}`} scope="col">{header}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row, rowIndex) => {
          const cells = Array.isArray(row.cells) ? row.cells : []
          return (
            <TableRow key={asText(row._key) || rowIndex}>
              {headers.map((_, cellIndex) => (
                <TableCell key={cellIndex}>
                  {asText(cells[cellIndex])}
                </TableCell>
              ))}
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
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
