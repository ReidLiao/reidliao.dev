'use client'

import { toast, Toaster } from 'sonner'

import { Button } from '~/components/shadcn/button'

import type { DownloadLink } from '~/config/resources'
import { cn } from '~/lib/utils'

export function ResourceDownloadButton({ name, link, primary, label }: {
  name: string
  link: DownloadLink
  primary: boolean
  label: string
}) {
  return (
    <Button
      asChild
      variant={primary ? 'download' : 'outline'}
      className={cn(
        'h-auto min-h-9 min-w-[94px] max-w-full whitespace-normal wrap-anywhere rounded-lg px-3.5 py-1 text-center text-sm',
        primary
          ? 'dark:bg-emerald-700 dark:text-white dark:hover:bg-emerald-800 dark:active:bg-emerald-900 dark:active:text-white'
          : 'bg-white dark:bg-zinc-900 dark:hover:bg-zinc-800'
      )}
    >
      <a
        href={link.url}
        target="_blank"
        rel="sponsored noopener"
        aria-label={`${label}：${name}（新窗口打开）`}
        onClick={() => toast(`正在跳转${link.name}…`, { id: 'resource-download', duration: 1400 })}
      >
        {label}
      </a>
    </Button>
  )
}

export function ResourceDownloadToaster() {
  return (
    <Toaster
      theme="dark"
      position="bottom-center"
      containerAriaLabel="资源下载提示"
      className="pointer-events-none [--normal-bg:#0a0a0a] [--normal-border:#27272a] [--normal-text:#fff]"
      toastOptions={{ className: 'pointer-events-none' }}
    />
  )
}
