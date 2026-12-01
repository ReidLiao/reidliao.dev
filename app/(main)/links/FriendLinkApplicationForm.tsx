'use client'

import React from 'react'

import { Alert } from '~/components/shadcn/alert'
import { Button } from '~/components/shadcn/button'
import { Input } from '~/components/shadcn/input'
import { Textarea } from '~/components/shadcn/textarea'

const fieldFocusClassName = 'mt-1.5 focus:border-[#047857] dark:focus:border-[#34D399]'

export function FriendLinkApplicationForm() {
  const emailHintId = React.useId()
  const [message, setMessage] = React.useState('')
  const [status, setStatus] = React.useState<'idle' | 'success' | 'error'>('idle')
  const [pending, setPending] = React.useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form).entries())
    setPending(true)
    setMessage('')
    try {
      const response = await fetch('/api/friend-links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const result = (await response.json()) as { message?: string }
      if (!response.ok) throw new Error(result.message ?? '暂时无法提交，请稍后重试。')
      setStatus('success')
      setMessage(result.message ?? '申请已送达，审核通过后会显示在这里。')
      form.reset()
    } catch (error) {
      setStatus('error')
      setMessage(error instanceof Error ? error.message : '网络暂时不可用，请稍后重试。')
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">站名
        <Input name="siteName" required maxLength={80} autoComplete="organization" className={fieldFocusClassName} />
      </label>
      <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">网站链接
        <Input name="url" type="url" required maxLength={2048} placeholder="https://" className={fieldFocusClassName} />
      </label>
      <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">简介
        <Textarea
          name="description"
          required
          maxLength={240}
          rows={3}
          className={`${fieldFocusClassName} field-sizing-content min-h-[calc(3lh+1.5rem+2px)] resize-none`}
        />
      </label>
      <div>
        <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">联系邮箱
          <Input name="email" type="email" required maxLength={254} autoComplete="email" aria-describedby={emailHintId} className={fieldFocusClassName} />
        </label>
        <p id={emailHintId} className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400">
          仅用于核实或回复，不会公开。
        </p>
      </div>
      <label aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
        请留空此项
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <Button type="submit" disabled={pending} aria-busy={pending} className="h-12 w-full rounded-xl">
        {pending ? '正在提交…' : '提交申请'}
      </Button>
      <div role="status" aria-live="polite" className="min-h-5">
        {message ? (
          <Alert variant={status === 'success' ? 'success' : 'error'} className="px-3 py-2 text-xs">
            {message}
          </Alert>
        ) : null}
      </div>
    </form>
  )
}
