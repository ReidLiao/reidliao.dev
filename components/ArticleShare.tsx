'use client'

import { Mail, Share2 } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { Button } from '~/components/shadcn/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '~/components/shadcn/dialog'

import { floatingContactButtonClassName } from './floating-contact-styles'
import { FloatingButtonTooltip } from './FloatingButtonTooltip'

type ShareProps = {
  title: string
  description?: string
  url: string
  label?: string
}

const publishingDestinations = [
  {
    name: '知乎',
    href: 'https://www.zhihu.com/creator',
    viewBox: '3.3 3.0 17.1 17.1',
    iconClassName: 'size-[18px] shrink-0 text-[#0066FF]',
    iconPath:
      'M7.685 4.078c-.271.73-.5 1.434-.68 2.11h4.587c.545-.006.445 1.168.445 1.171H9.384a58.104 58.104 0 01-.112 3.797h2.712c.388.023.393 1.251.393 1.266H9.183a9.223 9.223 0 01-.408 2.102l.757-.604c.452.456 1.512 1.712 1.906 2.177.473.681.063 2.081.063 2.081l-2.794-3.382c-.653 2.518-1.845 3.607-1.845 3.607-.523.468-1.58.82-2.64.516 2.218-1.73 3.44-3.917 3.667-6.497H4.491c0-.015.197-1.243.806-1.266h2.71c.024-.32.086-3.254.086-3.797H6.598c-.136.406-.158.447-.268.753-.594 1.095-1.603 1.122-1.907 1.155.906-1.821 1.416-3.6 1.591-4.064.425-1.124 1.671-1.125 1.671-1.125zM13.078 6h6.377v11.33h-2.573l-2.184 1.373-.401-1.373h-1.219zm1.313 1.219v8.86h.623l.263.937 1.455-.938h1.456v-8.86z',
  },
  {
    name: '掘金',
    href: 'https://juejin.cn/editor/drafts/new',
    viewBox: '0 0 24 24',
    iconClassName: 'size-[18px] shrink-0 text-[#1E80FF]',
    iconPath:
      'm12 14.316 7.454-5.88-2.022-1.625L12 11.1l-.004.003-5.432-4.288-2.02 1.624 7.452 5.88Zm0-7.247 2.89-2.298L12 2.453l-.004-.005-2.884 2.318 2.884 2.3Zm0 11.266-.005.002-9.975-7.87L0 12.088l.194.156 11.803 9.308 7.463-5.885L24 12.085l-2.023-1.624Z',
  },
]

const shareRowButtonClassName =
  'group h-11 min-w-0 w-full justify-start gap-2.5 rounded-none px-1.5 sm:h-10'

export function ArticleShare(props: ShareProps) {
  const pathname = usePathname()
  const [slot, setSlot] = useState<HTMLElement | null>(null)

  useEffect(() => {
    setSlot(document.getElementById('article-share-slot'))
  }, [pathname])

  if (!slot) return null
  return createPortal(<ShareButton key={props.url} {...props} />, slot)
}

function ShareButton({
  title,
  description,
  url,
  label = '分享文章',
}: ShareProps) {
  const [open, setOpen] = useState(false)
  const [mobilePanel, setMobilePanel] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [manualCopy, setManualCopy] = useState('')
  const areaRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelId = useId()
  const summary = description?.trim() ?? ''
  const shareText = [title, summary].filter(Boolean).join('\n')
  const excerpt = Array.from(shareText)
  const xText =
    excerpt.length > 120 ? excerpt.slice(0, 119).join('') + '…' : shareText
  const xQuery = new URLSearchParams({ text: xText, url })
  const xUrl = `https://twitter.com/intent/tweet?${xQuery.toString()}`
  const weiboQuery = new URLSearchParams({ title, url })
  const weiboUrl = `https://service.weibo.com/share/share.php?${weiboQuery.toString()}`
  const emailUrl =
    'mailto:?subject=' +
    encodeURIComponent(title) +
    '&body=' +
    encodeURIComponent([summary, url].filter(Boolean).join('\n\n'))

  useEffect(() => {
    if (!open) return
    const media = window.matchMedia('(max-width: 639px)')
    const syncViewport = (event: MediaQueryListEvent) => {
      setMobilePanel(event.matches)
    }
    media.addEventListener('change', syncViewport)
    return () => {
      media.removeEventListener('change', syncViewport)
    }
  }, [open])

  useEffect(() => {
    if (!open || mobilePanel) return
    const closeOnOutside = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !areaRef.current?.contains(event.target)
      ) {
        setOpen(false)
      }
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', closeOnOutside, true)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutside, true)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open, mobilePanel])

  async function toggleShare() {
    if (open) {
      setOpen(false)
      return
    }

    setFeedback('')
    setManualCopy('')
    const mobile = window.matchMedia('(max-width: 639px)').matches
    if (mobile && navigator.share) {
      try {
        await navigator.share({ title, text: summary, url })
        return
      } catch {
        // Let readers choose a website after dismissing the system picker.
      }
    }
    setMobilePanel(mobile)
    setOpen(true)
  }

  async function copyForPublishing(platform: string) {
    const text = `${title}\n${url}`
    setManualCopy('')
    try {
      await navigator.clipboard.writeText(text)
      setFeedback(`已复制，去${platform}粘贴发布`)
    } catch {
      setManualCopy(text)
      setFeedback('复制失败，请手动复制下方内容。')
    }
  }

  const options = (
    <div className="min-w-0">
      <div className="flex min-w-0 flex-col divide-y divide-zinc-200/70 border-t border-zinc-200/70 dark:divide-zinc-800 dark:border-zinc-800">
        <Button asChild variant="ghost" className={shareRowButtonClassName}>
          <a href={xUrl} target="_blank" rel="noopener noreferrer">
            <svg
              aria-hidden="true"
              viewBox="-1.5 -1.5 27 27"
              fill="currentColor"
              className="size-[18px] shrink-0 text-black dark:text-white"
            >
              <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.64 7.584H.47l8.6-9.835L0 1.154h7.594l5.243 6.932zM17.61 20.644h2.039L6.488 3.24H4.3z" />
            </svg>
            X
          </a>
        </Button>
        <Button asChild variant="ghost" className={shareRowButtonClassName}>
          <a href={weiboUrl} target="_blank" rel="noopener noreferrer">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="size-[18px] shrink-0 text-[#E6162D]"
            >
              <path d="M10.098 20.323c-3.977.391-7.414-1.406-7.672-4.02-.259-2.609 2.759-5.047 6.74-5.441 3.979-.394 7.413 1.404 7.671 4.018.259 2.6-2.759 5.049-6.737 5.439l-.002.004zM9.05 17.219c-.384.616-1.208.884-1.829.602-.612-.279-.793-.991-.406-1.593.379-.595 1.176-.861 1.793-.601.622.263.82.972.442 1.592zm1.27-1.627c-.141.237-.449.353-.689.253-.236-.09-.313-.361-.177-.586.138-.227.436-.346.672-.24.239.09.315.36.18.601l.014-.028zm.176-2.719c-1.893-.493-4.033.45-4.857 2.118-.836 1.704-.026 3.591 1.886 4.21 1.983.64 4.318-.341 5.132-2.179.8-1.793-.201-3.642-2.161-4.149zm7.563-1.224c-.346-.105-.57-.18-.405-.615.375-.977.42-1.804 0-2.404-.781-1.112-2.915-1.053-5.364-.03 0 0-.766.331-.571-.271.376-1.217.315-2.224-.27-2.809-1.338-1.337-4.869.045-7.888 3.08C1.309 10.87 0 13.273 0 15.348c0 3.981 5.099 6.395 10.086 6.395 6.536 0 10.888-3.801 10.888-6.82 0-1.822-1.547-2.854-2.915-3.284v.01zm1.908-5.092c-.766-.856-1.908-1.187-2.96-.962-.436.09-.706.511-.616.932.09.42.511.691.932.602.511-.105 1.067.044 1.442.465.376.421.466.977.316 1.473-.136.406.089.856.51.992.405.119.857-.105.992-.512.33-1.021.12-2.178-.646-3.035l.03.045zm2.418-2.195c-1.576-1.757-3.905-2.419-6.054-1.968-.496.104-.812.587-.706 1.081.104.496.586.813 1.082.707 1.532-.331 3.185.15 4.296 1.383 1.112 1.246 1.429 2.943.947 4.416-.165.48.106 1.007.586 1.157.479.165.991-.104 1.157-.586.675-2.088.241-4.478-1.338-6.235l.03.045z" />
            </svg>
            微博
          </a>
        </Button>
        {publishingDestinations.map(
          ({ name, href, viewBox, iconClassName, iconPath }) => (
            <Button
              key={name}
              asChild
              variant="ghost"
              className={shareRowButtonClassName}
            >
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => void copyForPublishing(name)}
              >
                <svg
                  aria-hidden="true"
                  viewBox={viewBox}
                  fill="currentColor"
                  fillRule="evenodd"
                  className={iconClassName}
                >
                  <path d={iconPath} />
                </svg>
                {name}
              </a>
            </Button>
          )
        )}
        <Button asChild variant="ghost" className={shareRowButtonClassName}>
          <a href={emailUrl}>
            <Mail
              aria-hidden="true"
              strokeWidth={1.75}
              className="size-[18px] shrink-0 text-zinc-600 transition-colors group-hover:text-zinc-900 dark:text-zinc-400 dark:group-hover:text-zinc-100"
            />
            通过邮件分享
          </a>
        </Button>
      </div>
      <p
        role="status"
        className="mt-2 text-center text-xs text-zinc-600 empty:hidden dark:text-zinc-400"
      >
        {feedback}
      </p>
      {manualCopy && (
        <textarea
          aria-label="待复制内容"
          readOnly
          value={manualCopy}
          rows={3}
          onFocus={(event) => event.target.select()}
          className="mt-2 w-full rounded border border-zinc-300 p-2 text-xs dark:border-zinc-700"
        />
      )}
    </div>
  )

  return (
    <div ref={areaRef} className="relative">
      <FloatingButtonTooltip label={label}>
        <button
          ref={triggerRef}
          type="button"
          aria-label={label}
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          onClick={toggleShare}
          className={floatingContactButtonClassName}
        >
          <Share2 aria-hidden="true" className="size-[18px]" />
        </button>
      </FloatingButtonTooltip>

      {open && mobilePanel && (
        <Dialog open onOpenChange={setOpen}>
          <DialogContent
            id={panelId}
            className="inset-x-0 top-auto bottom-0 max-h-[85dvh] w-full max-w-none translate-x-0 translate-y-0 gap-1.5 overflow-y-auto rounded-none rounded-t-2xl border-0 border-t bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] dark:bg-zinc-900"
            onCloseAutoFocus={(event) => {
              event.preventDefault()
              triggerRef.current?.focus()
            }}
          >
            <div className="min-w-0 px-1.5">
              <div className="flex items-center justify-between gap-2">
                <DialogTitle className="text-sm leading-5">
                  {label}
                </DialogTitle>
                <DialogClose asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    className="-my-2 -mr-2.5 h-11 min-w-11 shrink-0 px-3 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                  >
                    关闭
                  </Button>
                </DialogClose>
              </div>
              <DialogDescription className="mt-0.5 line-clamp-2 leading-5 wrap-anywhere">
                {title}
              </DialogDescription>
            </div>
            {options}
          </DialogContent>
        </Dialog>
      )}
      {open && !mobilePanel && (
        <div
          id={panelId}
          role="region"
          aria-label="分享选项"
          className="absolute right-full bottom-0 z-10 mr-2 max-h-[60dvh] w-64 max-w-[calc(100vw-5rem)] overflow-y-auto rounded-xl border border-zinc-200 bg-white p-2.5 pb-1.5 text-zinc-900 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        >
          <div className="mb-1.5 min-w-0 px-1.5">
            <h2 className="text-sm font-semibold leading-5">{label}</h2>
            <p className="mt-0.5 line-clamp-2 text-sm leading-5 wrap-anywhere text-zinc-600 dark:text-zinc-400">
              {title}
            </p>
          </div>
          {options}
        </div>
      )}
    </div>
  )
}
