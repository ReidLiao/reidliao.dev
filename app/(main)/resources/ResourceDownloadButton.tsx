'use client'

import { ArrowUpRight } from 'lucide-react'
import { useTheme } from 'next-themes'
import { toast, Toaster } from 'sonner'

import { Button } from '~/components/shadcn/button'
import { type DownloadLink, getLinkHost } from '~/config/resources'
import { cn } from '~/lib/utils'

export function ResourceDownloadButton({
  name,
  link,
  primary,
  label,
  fullWidthOnMobile = false,
}: {
  name: string
  link: DownloadLink
  primary: boolean
  label: string
  fullWidthOnMobile?: boolean
}) {
  const host = getLinkHost(link.url)
  const ariaLabel = host
    ? `${label}：${name}（${host}，新窗口打开）`
    : `${label}：${name}（新窗口打开）`

  return (
    <Button
      asChild
      variant={primary ? 'download' : 'outline'}
      className={cn(
        'group/link h-auto min-h-11 max-w-full touch-manipulation whitespace-normal wrap-anywhere rounded-lg px-3.5 py-2 text-center text-sm sm:min-h-9 sm:py-1.5',
        fullWidthOnMobile && 'w-full sm:w-auto',
        !primary && 'bg-white dark:bg-zinc-900 dark:hover:bg-zinc-800'
      )}
    >
      <a
        href={link.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={ariaLabel}
        onClick={() =>
          toast(`正在前往 ${link.name}…`, {
            id: 'resource-download',
            duration: 2200,
          })
        }
      >
        <span>{label}</span>
        <ArrowUpRight
          aria-hidden="true"
          className="size-4 shrink-0 transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 motion-reduce:transform-none"
        />
      </a>
    </Button>
  )
}

export function ResourceDownloadToaster() {
  const { resolvedTheme } = useTheme()

  return (
    <Toaster
      theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
      position="bottom-center"
      containerAriaLabel="资源下载提示"
      className="[--normal-bg:var(--color-white)] [--normal-border:var(--color-zinc-200)] [--normal-text:var(--color-zinc-900)] dark:[--normal-bg:var(--color-zinc-900)] dark:[--normal-border:var(--color-zinc-700)] dark:[--normal-text:var(--color-zinc-100)]"
    />
  )
}
