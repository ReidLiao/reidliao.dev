'use client'

import * as React from 'react'

import { Button } from './button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from './dialog'

export function AlertDialog({
  children,
  title,
  onConfirm,
  disabled = false,
}: {
  children: React.ReactElement
  title: string
  onConfirm: () => void
  disabled?: boolean
}) {
  const cancelRef = React.useRef<HTMLButtonElement>(null)

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent
        role="alertdialog"
        aria-describedby={undefined}
        className="max-w-sm"
        onPointerDownOutside={(event) => event.preventDefault()}
        onInteractOutside={(event) => event.preventDefault()}
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          cancelRef.current?.focus()
        }}
      >
        <DialogTitle>{title}</DialogTitle>
        <DialogFooter className="gap-2 sm:space-x-0">
          <DialogClose asChild>
            <Button
              ref={cancelRef}
              variant="outline"
              className="min-h-11 touch-manipulation sm:h-10 sm:min-h-10"
            >
              取消
            </Button>
          </DialogClose>
          <DialogClose asChild>
            <Button
              disabled={disabled}
              onClick={onConfirm}
              className="min-h-11 touch-manipulation bg-red-600 text-white hover:bg-red-700 active:bg-red-800 sm:h-10 sm:min-h-10 dark:bg-red-500 dark:text-zinc-950 dark:hover:bg-red-400"
            >
              确认删除
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
