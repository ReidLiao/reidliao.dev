'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { MessageCircle } from 'lucide-react'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import React from 'react'

import { FloatingButtonTooltip } from './FloatingButtonTooltip'

const buttonClassName = 'inline-flex size-11 items-center justify-center rounded-full border border-zinc-200 bg-white/90 text-zinc-600 shadow-lg shadow-zinc-800/5 ring-1 ring-zinc-900/5 backdrop-blur transition hover:border-emerald-700/50 hover:text-emerald-700 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-700 dark:border-zinc-700 dark:bg-zinc-900/90 dark:text-zinc-300 dark:ring-white/10 dark:hover:border-emerald-400/50 dark:hover:text-emerald-400 dark:focus-visible:ring-emerald-400'

export function FloatingContact() {
  const pathname = usePathname()
  return <ContactButtons key={pathname} />
}

function ContactButtons() {
  const [contactsExpanded, setContactsExpanded] = React.useState(false)
  const [wechatOpen, setWechatOpen] = React.useState(false)
  const wechatAreaRef = React.useRef<HTMLDivElement>(null)
  const contactsId = React.useId()
  const panelId = React.useId()
  const reduceMotion = useReducedMotion()

  React.useEffect(() => {
    if (!wechatOpen) return

    const close = () => setWechatOpen(false)
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !wechatAreaRef.current?.contains(event.target)) close()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }

    window.addEventListener('scroll', close, { passive: true })
    document.addEventListener('pointerdown', onPointerDown, true)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('scroll', close)
      document.removeEventListener('pointerdown', onPointerDown, true)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [wechatOpen])

  return (
    <div className="fixed right-5 bottom-20 z-40 flex flex-col-reverse items-end gap-2 sm:right-8 sm:bottom-24">
      <button
        type="button"
        aria-label="联系站长"
        aria-expanded={contactsExpanded}
        aria-controls={contactsId}
        onClick={() => {
          setContactsExpanded((value) => !value)
          setWechatOpen(false)
        }}
        className={`${buttonClassName} sm:hidden`}
      >
        <MessageCircle aria-hidden="true" className="size-[19px]" />
      </button>
      <div id={contactsId} className={`${contactsExpanded ? 'flex' : 'hidden'} flex-col items-end gap-2 sm:flex`}>
        <div ref={wechatAreaRef} className="relative">
          <FloatingButtonTooltip label="微信公众号">
            <button
              type="button"
              aria-label="微信公众号"
              aria-expanded={wechatOpen}
              aria-controls={wechatOpen ? panelId : undefined}
              onClick={() => setWechatOpen((value) => !value)}
              className={buttonClassName}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[19px]" fill="currentColor">
                <path d="M9.8 4.2c-4.1 0-7.4 2.7-7.4 6.1 0 1.9 1 3.5 2.7 4.6l-.7 2.4 3-1.4c.8.2 1.6.4 2.4.4 4.1 0 7.4-2.7 7.4-6.1s-3.3-6-7.4-6Zm-2.5 7a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8Zm5 0a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8Z" />
                <path d="M21.7 13.1c0-2.8-2.6-5.1-5.9-5.4.5.9.8 1.8.8 2.8 0 3.4-3.2 6.2-7.3 6.6 1.1 1.5 3.1 2.5 5.4 2.5.7 0 1.4-.1 2.1-.3l2.4 1.1-.6-2c1.9-1.1 3.1-3 3.1-5.3Zm-6.8 1a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6Zm3.7 0a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6Z" />
              </svg>
            </button>
          </FloatingButtonTooltip>
          <AnimatePresence>
            {wechatOpen ? (
              <motion.div
                id={panelId}
                role="region"
                aria-label="微信公众号二维码"
                className="absolute right-full -bottom-10 mr-2 max-h-[calc(100dvh-10rem)] sm:max-h-[calc(100dvh-7rem)] w-max overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-2.5 text-center shadow-xl dark:border-zinc-700 dark:bg-zinc-900"
                initial={{ opacity: 0, scale: 0.96, y: 4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 4 }}
                transition={{ duration: reduceMotion ? 0 : 0.15 }}
              >
                <div className="mx-auto w-[212px] rounded-xl bg-white p-1.5">
                  <Image
                    src="/wechat-qrcode.jpg"
                    alt="微信公众号二维码"
                    width={200}
                    height={200}
                    className="block size-[200px] max-w-none rounded-lg object-contain"
                  />
                </div>
                <p className="mt-2 whitespace-nowrap text-xs text-zinc-600 dark:text-zinc-300">
                  微信扫一扫关注公众号
                </p>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        <FloatingButtonTooltip label="发送邮件">
          <a href="mailto:hi@reidliao.dev" aria-label="发送邮件" className={buttonClassName}>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m4 7 8 6 8-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </FloatingButtonTooltip>
      </div>
    </div>
  )
}
