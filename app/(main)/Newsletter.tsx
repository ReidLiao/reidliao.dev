'use client'

import { clsxm } from '@zolplay/utils'
import dynamic from 'next/dynamic'
import React from 'react'

import { TiltedSendIcon } from '~/assets'
import { Alert } from '~/components/shadcn/alert'
import { Button } from '~/components/shadcn/button'
import { Input } from '~/components/shadcn/input'

const NewsletterReward = dynamic(() => import('./NewsletterReward'), {
  ssr: false,
})

const formId = '5108903'
const emailPattern = /^(?!\.)(?!.*\.\.)([A-Z0-9_+-\.]*)[A-Z0-9_+-]@([A-Z0-9][A-Z0-9-]*\.)+[A-Z]{2,}$/i

export function Newsletter({
  subCount,
  variant = 'card',
}: {
  subCount?: string
  variant?: 'card' | 'footer'
}) {
  const isFooter = variant === 'footer'
  const [email, setEmail] = React.useState('')
  const [emailError, setEmailError] = React.useState('')
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isSubscribed, setIsSubscribed] = React.useState(false)
  const [submitError, setSubmitError] = React.useState('')

  React.useEffect(() => {
    if (!isSubscribed) return
    const timer = window.setTimeout(() => setIsSubscribed(false), 60000)
    return () => window.clearTimeout(timer)
  }, [isSubscribed])

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    const normalizedEmail = email.trim()
    if (
      !normalizedEmail ||
      !emailPattern.test(normalizedEmail)
    ) {
      setEmailError('邮箱地址不正确')
      return
    }

    setEmailError('')
    setSubmitError('')
    setIsSubmitting(true)

    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: { email: normalizedEmail, formId } }),
      })

      if (!response.ok) {
        setSubmitError('订阅暂时无法完成，请稍后再试。')
        return
      }

      setEmail('')
      setIsSubscribed(true)
    } catch {
      setSubmitError('网络暂时不可用，请检查连接后重试。')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form
      noValidate
      className={clsxm(
        'relative transition-opacity',
        'rounded-2xl border border-zinc-100 p-6 dark:border-zinc-700/40',
        isFooter && 'bg-white shadow-xs dark:bg-zinc-900',
        isSubmitting && 'pointer-events-none opacity-70'
      )}
      onSubmit={onSubmit}
    >
      <input type="hidden" name="formId" value={formId} />
      <h2 className="flex items-center text-sm font-semibold text-zinc-900 dark:text-zinc-100">
        <TiltedSendIcon className="h-5 w-5 flex-none" />
        <span className="ml-2">邮件订阅</span>
      </h2>
      <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400 md:text-sm">
        有新折腾时，我发你一封邮件，每月最多一封。
        {subCount ? (
          <>
            已有 <strong className="font-bold text-[#047857] dark:text-[#34D399]">{subCount}</strong> 位订阅者，
          </>
        ) : null}
        随时可取消。
      </p>
      {isSubscribed ? (
        <Alert
          variant="success"
          className="mt-6 px-3 py-2 text-xs"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          请查收订阅确认邮件 ✉️
        </Alert>
      ) : (
        <div className="mt-6 flex h-10">
          <Input
            type="email"
            name="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              setEmailError('')
            }}
            placeholder="你的邮箱"
            aria-label="电子邮箱"
            aria-invalid={emailError ? 'true' : undefined}
            aria-describedby={emailError ? 'newsletter-email-error' : undefined}
            autoComplete="email"
            required
            className="h-10 min-w-0 flex-auto"
          />
          <Button
            type="submit"
            className={clsxm(
              'ml-2 flex-none',
              isFooter &&
                'bg-black font-semibold text-white hover:bg-zinc-800 active:bg-black active:text-white/70 dark:bg-black dark:text-white dark:hover:bg-zinc-800'
            )}
            disabled={isSubmitting}
          >
            {isSubmitting ? '提交中…' : '订阅'}
          </Button>
        </div>
      )}
      {isSubscribed ? <NewsletterReward /> : null}
      {emailError ? (
        <p
          id="newsletter-email-error"
          role="alert"
          aria-live="assertive"
          className="mt-2 text-xs font-medium text-red-600 dark:text-red-400"
        >
          {emailError}
        </p>
      ) : null}
      {submitError ? (
        <Alert variant="error" role="alert" aria-live="assertive" className="mt-2 px-3 py-2 text-xs">
          {submitError}
        </Alert>
      ) : null}
    </form>
  )
}
