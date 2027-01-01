'use client'

import { AlertTriangle, Check, Copy, Maximize2 } from 'lucide-react'
import Image from 'next/image'
import QRCode from 'qrcode'
import React, { useEffect, useId, useRef, useState } from 'react'
import { toast } from 'sonner'

import { Alert } from '~/components/shadcn/alert'
import { Badge } from '~/components/shadcn/badge'
import { Button } from '~/components/shadcn/button'
import { Skeleton } from '~/components/shadcn/skeleton'
import { cn } from '~/lib/utils'

export type CryptoDonationOption = {
  id: string
  currency: string
  network: string
  address: string
  badge?: string
}

export type QrPreviewData = {
  title: string
  subtitle: string
  src: string
  alt: string
  downloadName?: string
  note?: string
}

type DonationAddressProps = {
  options: readonly CryptoDonationOption[]
  onPreviewQr: (data: QrPreviewData) => void
}

export function DonationAddress({
  options,
  onPreviewQr,
}: DonationAddressProps) {
  const [selectedId, setSelectedId] = useState(options[0]?.id ?? '')
  const [qrCode, setQrCode] = useState('')
  const [qrStatus, setQrStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading'
  )
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>(
    'idle'
  )
  const copyTimerRef = useRef<number | null>(null)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const tabListId = useId()

  const activeCoin =
    options.find((item) => item.id === selectedId) ?? options[0]

  useEffect(() => {
    if (!activeCoin) return
    let active = true
    setQrStatus('loading')
    setQrCode('')

    QRCode.toDataURL(activeCoin.address, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 240,
      color: {
        dark: '#000212',
        light: '#ffffff',
      },
    })
      .then((dataUrl) => {
        if (!active) return
        setQrCode(dataUrl)
        setQrStatus('ready')
      })
      .catch(() => {
        if (!active) return
        setQrStatus('error')
      })

    return () => {
      active = false
    }
  }, [activeCoin])

  useEffect(() => {
    setCopyStatus('idle')
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current)
      copyTimerRef.current = null
    }
  }, [selectedId])

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  if (!activeCoin) return null

  const handleCopy = async () => {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current)
      copyTimerRef.current = null
    }

    try {
      await navigator.clipboard.writeText(activeCoin.address)
      setCopyStatus('copied')
      toast.success(`已复制 ${activeCoin.currency}（${activeCoin.network}）地址`, {
        id: 'donation-address-copied',
      })
      copyTimerRef.current = window.setTimeout(() => {
        setCopyStatus('idle')
        copyTimerRef.current = null
      }, 2400)
    } catch {
      setCopyStatus('error')
    }
  }

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex: number | null = null
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % options.length
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + options.length) % options.length
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = options.length - 1
    }

    if (nextIndex === null) return
    event.preventDefault()
    const nextOption = options[nextIndex]
    if (nextOption) {
      setSelectedId(nextOption.id)
      tabRefs.current[nextIndex]?.focus()
    }
  }

  const openQrPreview = () => {
    if (qrStatus !== 'ready' || !qrCode) return
    onPreviewQr({
      title: `${activeCoin.currency}（${activeCoin.network}）收款码`,
      subtitle: `请确保钱包转账网络选择 ${activeCoin.network}，转错链资产无法找回。`,
      src: qrCode,
      alt: `${activeCoin.currency} ${activeCoin.network} 捐赠地址二维码`,
      downloadName: `reidliao-donate-${activeCoin.id}.png`,
      note: activeCoin.address,
    })
  }

  const activeTabId = `${tabListId}-tab-${activeCoin.id}`
  const activePanelId = `${tabListId}-panel-${activeCoin.id}`

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white/85 p-4 sm:p-5 dark:border-zinc-800 dark:bg-zinc-900/60">
      {/* 币种切换标签 */}
      <div
        role="tablist"
        aria-label="选择加密货币"
        className="grid grid-cols-3 gap-2"
      >
        {options.map((option, index) => {
          const active = option.id === activeCoin.id
          return (
            <button
              key={option.id}
              ref={(node) => {
                tabRefs.current[index] = node
              }}
              id={`${tabListId}-tab-${option.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={`${tabListId}-panel-${option.id}`}
              tabIndex={active ? 0 : -1}
              onClick={() => setSelectedId(option.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              className={cn(
                'flex min-h-12 touch-manipulation flex-col items-start justify-center rounded-xl border px-3 py-2 text-left transition-colors',
                active
                  ? 'border-emerald-700/45 bg-emerald-700/10 text-emerald-900 dark:border-emerald-400/45 dark:bg-emerald-400/10 dark:text-emerald-200'
                  : 'border-zinc-200 bg-zinc-50/75 text-zinc-700 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950/40 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-100'
              )}
            >
              <span
                translate="no"
                className="font-mono text-sm font-semibold leading-tight"
              >
                {option.currency}
              </span>
              <span
                translate="no"
                className={cn(
                  'mt-0.5 truncate max-w-full font-mono text-[11px] leading-tight',
                  active
                    ? 'text-emerald-800 dark:text-emerald-300'
                    : 'text-zinc-600 dark:text-zinc-400'
                )}
              >
                {option.network}
              </span>
            </button>
          )
        })}
      </div>

      {/* 当前币种工程卡内容 */}
      <div
        id={activePanelId}
        role="tabpanel"
        aria-labelledby={activeTabId}
        className="mt-5"
      >
        <div className="flex flex-wrap items-center gap-2">
          <h3
            translate="no"
            className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
          >
            {activeCoin.currency}
          </h3>
          <Badge variant="outline" translate="no" className="font-mono">
            {activeCoin.network}
          </Badge>
          {activeCoin.badge ? (
            <Badge variant="secondary">{activeCoin.badge}</Badge>
          ) : null}
        </div>

        {/* 内联单链警示条（取代原误导性下拉框） */}
        <Alert
          variant="warning"
          className="mt-3.5 flex items-start gap-2.5 px-3.5 py-2.5 text-xs leading-relaxed sm:text-sm"
        >
          <AlertTriangle
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-amber-700 dark:text-amber-400"
          />
          <p className="text-pretty">
            仅支持{' '}
            <strong
              translate="no"
              className="font-mono font-semibold text-zinc-900 dark:text-zinc-100"
            >
              {activeCoin.network}
            </strong>{' '}
            网络转账，切勿选择其他链，否则资产无法找回。
          </p>
        </Alert>

        {/* 全宽地址块：桌面端三币种均可单行完整显示，点击即可全选 */}
        <div className="mt-4">
          <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            收款地址（点击可全选）
          </p>
          <div className="mt-1.5 rounded-xl border border-zinc-200 bg-zinc-50/90 px-3.5 py-2.5 dark:border-zinc-800 dark:bg-zinc-950/60">
            <code
              translate="no"
              className="block select-all break-all font-mono text-xs leading-relaxed text-zinc-900 dark:text-zinc-100"
            >
              {activeCoin.address}
            </code>
          </div>
        </div>

        {/* 操作区 + 高清二维码 */}
        <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-1 flex-col gap-2.5">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
              <Button
                type="button"
                variant="download"
                onClick={handleCopy}
                aria-label={`复制 ${activeCoin.currency}（${activeCoin.network}）捐赠地址`}
                className="min-h-11 w-full touch-manipulation sm:min-h-10 sm:w-auto"
              >
                {copyStatus === 'copied' ? (
                  <>
                    <Check aria-hidden="true" className="size-4 shrink-0" />
                    <span>已复制地址</span>
                  </>
                ) : (
                  <>
                    <Copy aria-hidden="true" className="size-4 shrink-0" />
                    <span>复制地址</span>
                  </>
                )}
              </Button>

              <Button
                type="button"
                variant="outline"
                disabled={qrStatus !== 'ready'}
                onClick={openQrPreview}
                aria-label={`放大查看 ${activeCoin.currency} 收款二维码`}
                className="min-h-11 w-full touch-manipulation sm:min-h-10 sm:w-auto"
              >
                <Maximize2 aria-hidden="true" className="size-4 shrink-0" />
                <span>放大二维码</span>
              </Button>
            </div>

            <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              钱包 App 扫码或粘贴上方地址均可完成转账。
            </p>

            <span role="status" aria-live="polite" className="sr-only">
              {copyStatus === 'copied'
                ? `已复制 ${activeCoin.currency} ${activeCoin.network} 捐赠地址`
                : ''}
            </span>

            {copyStatus === 'error' ? (
              <p
                role="alert"
                aria-live="assertive"
                className="text-xs text-rose-700 dark:text-rose-400"
              >
                复制失败，请点击上方地址框全选后手动复制。
              </p>
            ) : null}
          </div>

          {/* 高清二维码容器：含加载骨架与失败降级 */}
          <div className="mx-auto shrink-0 sm:mx-0">
            {qrStatus === 'loading' ? (
              <div
                aria-busy="true"
                aria-label={`正在生成 ${activeCoin.currency} 收款二维码…`}
                className="flex h-44 w-44 items-center justify-center rounded-xl bg-white p-2.5 ring-1 ring-zinc-900/5 sm:h-40 sm:w-40 dark:bg-white/95 dark:ring-white/10"
              >
                <Skeleton aria-hidden="true" className="h-full w-full rounded-lg" />
              </div>
            ) : qrStatus === 'error' ? (
              <div
                role="status"
                className="flex h-44 w-44 items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-zinc-50 px-4 text-center text-xs leading-relaxed text-zinc-600 sm:h-40 sm:w-40 dark:border-zinc-700 dark:bg-zinc-950/50 dark:text-zinc-400"
              >
                二维码暂不可用，请直接复制上方地址
              </div>
            ) : (
              <button
                type="button"
                onClick={openQrPreview}
                aria-label={`放大查看 ${activeCoin.currency}（${activeCoin.network}）捐赠地址二维码`}
                className="group flex h-44 w-44 touch-manipulation items-center justify-center rounded-xl bg-white p-2.5 ring-1 ring-zinc-900/5 transition-colors hover:ring-emerald-700/45 sm:h-40 sm:w-40 dark:bg-white/95 dark:ring-white/10 dark:hover:ring-emerald-400/50"
              >
                <Image
                  src={qrCode}
                  alt={`${activeCoin.currency} ${activeCoin.network} 捐赠地址二维码`}
                  width={240}
                  height={240}
                  className="h-full w-full"
                  unoptimized
                />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
