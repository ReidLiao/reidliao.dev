'use client'

import { ChevronDown } from 'lucide-react'
import Image from 'next/image'
import QRCode from 'qrcode'
import React from 'react'
import { toast } from 'sonner'

import { ClipboardCheckIcon } from '~/assets'
import { Button } from '~/components/shadcn/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '~/components/shadcn/dialog'
import { Select } from '~/components/shadcn/select'

type DonationAddressProps = {
  currency: string
  network: string
  networks: readonly string[]
  address: string
  note?: string
}

export function DonationAddress({
  currency,
  network,
  networks,
  address,
  note,
}: DonationAddressProps) {
  const [qrCode, setQrCode] = React.useState('')
  const [copyError, setCopyError] = React.useState('')
  const [selectedNetwork, setSelectedNetwork] = React.useState('')
  const [incorrectNetwork, setIncorrectNetwork] = React.useState('')
  const networkSelect = React.useRef<HTMLSelectElement>(null)
  const networkSelectId = React.useId()

  React.useEffect(() => {
    let active = true

    QRCode.toDataURL(address, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 200,
      color: {
        dark: '#000212',
        light: '#ffffff',
      },
    })
      .then((dataUrl) => {
        if (active) setQrCode(dataUrl)
      })
      .catch(() => undefined)

    return () => {
      active = false
    }
  }, [address])

  const handleCopy = async () => {
    setCopyError('')
    try {
      await navigator.clipboard.writeText(address)
      toast.success('已复制', { id: 'donation-address-copied' })
    } catch {
      setCopyError('复制失败，请手动选中并复制地址。')
    }
  }

  return (
    <article className="rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              {currency}
            </h2>
            <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
              {network}
            </span>
            {note ? (
              <span className="rounded-full bg-emerald-700/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-700/20 dark:bg-emerald-400/10 dark:text-emerald-400 dark:ring-emerald-400/20">
                {note}
              </span>
            ) : null}
          </div>
          <p className="mt-4 break-all font-mono text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            {address}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopy}
            className="relative mt-3 h-8 gap-1.5 rounded-lg px-2.5 text-xs text-zinc-600 after:absolute after:-inset-y-2 after:inset-x-0 after:content-[''] dark:text-zinc-300"
            aria-label={`复制 ${currency} 捐赠地址`}
          >
            <ClipboardCheckIcon className="h-3.5 w-3.5" />
            复制地址
          </Button>
          {copyError ? (
            <p role="alert" aria-live="assertive" className="mt-2 text-xs text-red-600 dark:text-red-400">
              {copyError}
            </p>
          ) : null}
          <div className="mt-4 max-w-64">
            <label htmlFor={networkSelectId} className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              核对转账网络
            </label>
            <div className="relative mt-1.5">
              <Select
                ref={networkSelect}
                id={networkSelectId}
                value={selectedNetwork}
                onChange={(event) => {
                  const choice = event.currentTarget.value
                  setSelectedNetwork(choice === network ? choice : '')
                  if (choice !== network) setIncorrectNetwork(choice)
                }}
                className="h-11 rounded-lg"
              >
                <option value="" disabled>选择钱包里的网络</option>
                {networks.map((choice) => <option key={choice}>{choice}</option>)}
                <option>其他网络</option>
              </Select>
              <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-zinc-500" />
            </div>
          </div>
        </div>

        <div className="flex h-[216px] w-[216px] shrink-0 items-center justify-center rounded-xl bg-white p-2 ring-1 ring-zinc-900/5 dark:ring-white/10">
          {qrCode ? (
            <Image
              src={qrCode}
              alt={`${currency} ${network} 捐赠地址二维码`}
              width={200}
              height={200}
              className="h-full w-full"
              unoptimized
            />
          ) : null}
        </div>
      </div>
      <Dialog open={Boolean(incorrectNetwork)} onOpenChange={(open) => { if (!open) setIncorrectNetwork('') }}>
        <DialogContent
          className="max-w-sm"
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            networkSelect.current?.focus()
          }}
        >
          <DialogHeader>
            <DialogTitle>转账网络不匹配</DialogTitle>
            <DialogDescription className="leading-relaxed">
              你选了「{incorrectNetwork}」，但此 {currency} 地址仅接受 {network}。请在钱包里切换到正确的网络后再转账，以免资产无法找回。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button className="min-h-11">返回核对</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </article>
  )
}
