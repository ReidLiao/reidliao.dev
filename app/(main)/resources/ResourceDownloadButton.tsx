'use client'

import { toast, Toaster } from 'sonner'

import { Button } from '~/components/shadcn/button'

export function ResourceDownloadButton({ name, url }: { name: string; url: string }) {
  return (
    <Button
      asChild
      variant="download"
      className="h-9 min-w-[94px] shrink-0 rounded-lg px-3.5 text-sm dark:bg-emerald-700 dark:text-white dark:hover:bg-emerald-800 dark:active:bg-emerald-900 dark:active:text-white"
    >
      <a
        href={url}
        target="_blank"
        rel="sponsored noopener"
        aria-label={`下载：${name}（新窗口打开）`}
        onClick={() => toast('正在跳转夸克网盘…', { id: 'resource-download', duration: 1400 })}
      >
        下载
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
