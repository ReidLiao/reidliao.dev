'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { Download, Maximize2, X } from 'lucide-react'
import Image from 'next/image'
import React, { useId, useRef, useState } from 'react'

import { Badge } from '~/components/shadcn/badge'
import { Button } from '~/components/shadcn/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '~/components/shadcn/dialog'
import { cn } from '~/lib/utils'

import {
  type CryptoDonationOption,
  DonationAddress,
  type QrPreviewData,
} from './DonationAddress'

export type QrDonationOption = {
  id: string
  name: string
  subtitle: string
  image: string
  downloadName: string
  alt: string
}

type DonateMethod = 'qr' | 'crypto'

type DonateChannelsProps = {
  qrChannels: readonly QrDonationOption[]
  cryptoChannels: readonly CryptoDonationOption[]
}

const methodTabs: readonly { id: DonateMethod; label: string; recommended?: boolean }[] = [
  { id: 'qr', label: '扫码支付', recommended: true },
  { id: 'crypto', label: '加密货币' },
]

export function DonateChannels({
  qrChannels,
  cryptoChannels,
}: DonateChannelsProps) {
  const [activeMethod, setActiveMethod] = useState<DonateMethod>('qr')
  const [previewQr, setPreviewQr] = useState<QrPreviewData | null>(null)
  const reduceMotion = useReducedMotion()
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const baseId = useId()

  const handleMethodKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex: number | null = null
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % methodTabs.length
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + methodTabs.length) % methodTabs.length
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = methodTabs.length - 1
    }

    if (nextIndex === null) return
    event.preventDefault()
    const nextTab = methodTabs[nextIndex]
    if (nextTab) {
      setActiveMethod(nextTab.id)
      tabRefs.current[nextIndex]?.focus()
    }
  }

  return (
    <section aria-labelledby="donate-methods-heading" className="min-w-0">
      <div className="flex flex-col gap-3.5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="donate-methods-heading"
            className="text-lg font-semibold tracking-tight text-balance text-zinc-900 dark:text-zinc-100"
          >
            选择捐赠方式
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-pretty text-zinc-600 dark:text-zinc-400">
            {activeMethod === 'qr'
              ? '桌面端直接手机扫码；手机端可保存二维码后在对应 App 扫码，并备注昵称便于核实。'
              : '支持链上直接转账，切换币种后请核对下方提示的对应主网。'}
          </p>
        </div>
      </div>

      {/* 顶部主分段切换：扫码支付（推荐） | 加密货币 */}
      <div
        role="tablist"
        aria-label="捐赠方式分类"
        className="mt-4 grid grid-cols-2 gap-1 rounded-xl border border-zinc-200 bg-zinc-100/80 p-1 sm:inline-grid sm:w-auto sm:grid-cols-none sm:auto-cols-auto sm:grid-flow-col dark:border-zinc-800 dark:bg-zinc-900/80"
      >
        {methodTabs.map((tab, index) => {
          const active = activeMethod === tab.id
          return (
            <button
              key={tab.id}
              ref={(node) => {
                tabRefs.current[index] = node
              }}
              id={`${baseId}-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={`${baseId}-panel-${tab.id}`}
              tabIndex={active ? 0 : -1}
              onClick={() => setActiveMethod(tab.id)}
              onKeyDown={(event) => handleMethodKeyDown(event, index)}
              className={cn(
                'relative inline-flex min-h-11 touch-manipulation items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors sm:min-h-10',
                active
                  ? 'text-emerald-800 dark:text-emerald-300'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100'
              )}
            >
              {active ? (
                <motion.span
                  layoutId="donate-method-pill"
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 380, damping: 30 }
                  }
                  className="absolute inset-0 rounded-lg bg-white ring-1 ring-emerald-700/20 dark:bg-zinc-800 dark:ring-emerald-400/25"
                />
              ) : null}
              <span className="relative z-10">{tab.label}</span>
              {tab.recommended ? (
                <Badge variant="default" className="relative z-10">
                  推荐
                </Badge>
              ) : (
                <span
                  className={cn(
                    'relative z-10 font-mono text-[11px] tabular-nums',
                    active
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-zinc-600 dark:text-zinc-400'
                  )}
                >
                  {cryptoChannels.length} 币种
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* 面板 1：支付宝 / 微信扫码双卡 */}
      {activeMethod === 'qr' ? (
        <div
          id={`${baseId}-panel-qr`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-qr`}
          className="mt-5 grid gap-4 sm:grid-cols-2"
        >
          {qrChannels.map((channel) => (
            <article
              key={channel.id}
              className="flex flex-col rounded-2xl border border-zinc-200 bg-white/85 p-5 dark:border-zinc-800 dark:bg-zinc-900/60"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  {channel.name}
                </h3>
                <span className="text-xs text-zinc-600 dark:text-zinc-400">
                  {channel.subtitle}
                </span>
              </div>

              <button
                type="button"
                onClick={() =>
                  setPreviewQr({
                    title: `${channel.name}收款码`,
                    subtitle: '扫码后输入任意金额，并备注昵称便于站长核实上榜。',
                    src: channel.image,
                    alt: channel.alt,
                    downloadName: channel.downloadName,
                  })
                }
                aria-label={`放大查看${channel.alt}`}
                className="group mx-auto mt-4 flex h-48 w-48 touch-manipulation items-center justify-center rounded-xl bg-white p-2.5 ring-1 ring-zinc-900/5 transition-colors hover:ring-emerald-700/45 sm:h-44 sm:w-44 sm:p-3 dark:bg-white/95 dark:ring-white/10 dark:hover:ring-emerald-400/50"
              >
                <Image
                  src={channel.image}
                  alt={channel.alt}
                  width={200}
                  height={200}
                  priority
                  className="h-full w-full"
                  unoptimized
                />
              </button>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <Button
                  asChild
                  variant="download"
                  className="min-h-11 w-full touch-manipulation px-3 sm:min-h-10"
                >
                  <a href={channel.image} download={channel.downloadName}>
                    <Download aria-hidden="true" className="size-4 shrink-0" />
                    <span>保存二维码</span>
                  </a>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    setPreviewQr({
                      title: `${channel.name}收款码`,
                      subtitle: '扫码后输入任意金额，并备注昵称便于站长核实上榜。',
                      src: channel.image,
                      alt: channel.alt,
                      downloadName: channel.downloadName,
                    })
                  }
                  className="min-h-11 w-full touch-manipulation px-3 sm:min-h-10"
                >
                  <Maximize2 aria-hidden="true" className="size-4 shrink-0" />
                  <span>放大扫码</span>
                </Button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        /* 面板 2：加密货币单张完整工程卡 */
        <div
          id={`${baseId}-panel-crypto`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-crypto`}
          className="mt-5"
        >
          <DonationAddress
            options={cryptoChannels}
            onPreviewQr={setPreviewQr}
          />
        </div>
      )}

      {/* 放大扫码预览弹窗 */}
      <Dialog
        open={Boolean(previewQr)}
        onOpenChange={(open) => {
          if (!open) setPreviewQr(null)
        }}
      >
        <DialogContent className="max-w-sm overscroll-contain rounded-2xl p-5 sm:p-6">
          {previewQr ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <DialogHeader>
                  <DialogTitle className="text-base font-semibold leading-snug">
                    {previewQr.title}
                  </DialogTitle>
                  <DialogDescription className="leading-relaxed">
                    {previewQr.subtitle}
                  </DialogDescription>
                </DialogHeader>
                <DialogClose asChild>
                  <button
                    type="button"
                    aria-label="关闭二维码预览"
                    className="-mt-1 -mr-1 inline-flex size-11 shrink-0 touch-manipulation items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 sm:size-9 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                  >
                    <X aria-hidden="true" className="size-4" />
                  </button>
                </DialogClose>
              </div>

              <div className="mx-auto my-2 flex h-64 w-64 items-center justify-center rounded-2xl bg-white p-3.5 ring-1 ring-zinc-900/10 dark:bg-white/95 dark:ring-white/15">
                <Image
                  src={previewQr.src}
                  alt={previewQr.alt}
                  width={240}
                  height={240}
                  className="h-full w-full"
                  unoptimized
                />
              </div>

              {previewQr.note ? (
                <div className="rounded-xl border border-zinc-200 bg-zinc-100/70 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-950/60">
                  <code
                    translate="no"
                    className="block select-all break-all text-center font-mono text-xs leading-relaxed text-zinc-800 dark:text-zinc-200"
                  >
                    {previewQr.note}
                  </code>
                </div>
              ) : null}

              <DialogFooter className="mt-1 gap-2 sm:gap-2">
                {previewQr.downloadName ? (
                  <Button
                    asChild
                    variant="download"
                    className="min-h-11 w-full touch-manipulation sm:min-h-10 sm:w-auto"
                  >
                    <a href={previewQr.src} download={previewQr.downloadName}>
                      <Download aria-hidden="true" className="size-4 shrink-0" />
                      <span>保存二维码</span>
                    </a>
                  </Button>
                ) : null}
                <DialogClose asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-11 w-full touch-manipulation sm:min-h-10 sm:w-auto"
                  >
                    关闭
                  </Button>
                </DialogClose>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  )
}
