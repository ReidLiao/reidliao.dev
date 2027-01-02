'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import {
  AlertCircle,
  ArrowUp,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Trash2,
} from 'lucide-react'
import React from 'react'
import { useForm, useWatch } from 'react-hook-form'

import { Alert } from '~/components/shadcn/alert'
import { Button } from '~/components/shadcn/button'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '~/components/shadcn/field'
import { Input } from '~/components/shadcn/input'
import { Textarea } from '~/components/shadcn/textarea'
import { cn } from '~/lib/utils'

import {
  descriptionLimit,
  type FriendLinkFields,
  friendLinkFieldsSchema,
  normalizeFriendLinkUrl,
} from './application-schema'

const DRAFT_STORAGE_KEY = 'reidliao:friend-link-draft:v1'

const defaultFormValues: FriendLinkFields = {
  siteName: '',
  url: '',
  description: '',
  email: '',
}

type ApplicationReceipt = {
  siteName: string
  url: string
  message: string
}

function hasDraftContent(values: Partial<FriendLinkFields>): boolean {
  return Boolean(
    values.siteName?.trim() ||
      values.url?.trim() ||
      values.description?.trim() ||
      values.email?.trim()
  )
}

function readStoredDraft(): FriendLinkFields | null {
  try {
    const raw = window.sessionStorage.getItem(DRAFT_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<FriendLinkFields>
    const draft: FriendLinkFields = {
      siteName: typeof parsed.siteName === 'string' ? parsed.siteName : '',
      url: typeof parsed.url === 'string' ? parsed.url : '',
      description:
        typeof parsed.description === 'string' ? parsed.description : '',
      email: typeof parsed.email === 'string' ? parsed.email : '',
    }
    return hasDraftContent(draft) ? draft : null
  } catch {
    return null
  }
}

function writeStoredDraft(values: FriendLinkFields) {
  try {
    if (hasDraftContent(values)) {
      window.sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(values))
    } else {
      window.sessionStorage.removeItem(DRAFT_STORAGE_KEY)
    }
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function clearStoredDraft() {
  try {
    window.sessionStorage.removeItem(DRAFT_STORAGE_KEY)
  } catch {
    // Ignore storage errors
  }
}

function RequiredMark() {
  return (
    <span aria-hidden="true" className="text-rose-600 dark:text-rose-400">
      *
    </span>
  )
}

export function FriendLinkApplicationForm() {
  const fieldId = React.useId()
  const [status, setStatus] = React.useState<{
    kind: 'idle' | 'error' | 'limited'
    message: string
    showMailFallback?: boolean
  }>({ kind: 'idle', message: '' })
  const [receipt, setReceipt] = React.useState<ApplicationReceipt | null>(null)
  const [pending, setPending] = React.useState(false)
  const [draftHydrated, setDraftHydrated] = React.useState(false)
  const [draftRestored, setDraftRestored] = React.useState(false)
  const [undoSnapshot, setUndoSnapshot] =
    React.useState<FriendLinkFields | null>(null)

  const submittingRef = React.useRef(false)
  const honeypotRef = React.useRef<HTMLInputElement>(null)
  const statusAlertRef = React.useRef<HTMLDivElement>(null)
  const receiptHeadingRef = React.useRef<HTMLHeadingElement>(null)
  const formHeadingRef = React.useRef<HTMLHeadingElement>(null)

  const {
    control,
    register,
    reset,
    getValues,
    setValue,
    trigger,
    handleSubmit,
    formState: { errors },
  } = useForm<FriendLinkFields>({
    resolver: zodResolver(friendLinkFieldsSchema, undefined, { raw: true }),
    defaultValues: defaultFormValues,
  })

  const watchedValues = useWatch({ control })
  const descriptionLength = watchedValues.description?.length ?? 0
  const hasUnsavedInput = hasDraftContent(watchedValues)
  const showUndoClear = Boolean(undoSnapshot && !hasUnsavedInput)

  // Restore session draft once on mount
  React.useEffect(() => {
    const restored = readStoredDraft()
    if (restored) {
      reset(restored)
      setDraftRestored(true)
    }
    setDraftHydrated(true)
  }, [reset])

  // Persist session draft on changes after initial hydration
  React.useEffect(() => {
    if (!draftHydrated) return
    writeStoredDraft({
      siteName: watchedValues.siteName ?? '',
      url: watchedValues.url ?? '',
      description: watchedValues.description ?? '',
      email: watchedValues.email ?? '',
    })
  }, [
    draftHydrated,
    watchedValues.description,
    watchedValues.email,
    watchedValues.siteName,
    watchedValues.url,
  ])

  // Warn before closing tab with unsaved changes
  React.useEffect(() => {
    if (!hasUnsavedInput || receipt) return
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!hasDraftContent(getValues())) return
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [getValues, hasUnsavedInput, receipt])

  // Auto-dismiss undo window after 6 seconds
  React.useEffect(() => {
    if (!undoSnapshot) return
    const timer = window.setTimeout(() => setUndoSnapshot(null), 6000)
    return () => window.clearTimeout(timer)
  }, [undoSnapshot])

  // Move focus to status alert on submit error / rate limit
  React.useEffect(() => {
    if (status.kind !== 'idle') {
      statusAlertRef.current?.focus()
    }
  }, [status])

  // Move focus to receipt heading on success
  React.useEffect(() => {
    if (receipt) {
      receiptHeadingRef.current?.focus()
    }
  }, [receipt])

  function handleUrlBlur(event: React.FocusEvent<HTMLInputElement>) {
    const rawValue = event.target.value
    const normalized = normalizeFriendLinkUrl(rawValue)
    if (normalized !== rawValue) {
      setValue('url', normalized, {
        shouldDirty: true,
        shouldTouch: true,
        shouldValidate: Boolean(errors.url),
      })
    }
  }

  function handleClearDraft() {
    const current = getValues()
    setUndoSnapshot({ ...current })
    reset(defaultFormValues)
    clearStoredDraft()
    setDraftRestored(false)
    setStatus({ kind: 'idle', message: '' })
  }

  function handleUndoClear() {
    if (!undoSnapshot) return
    reset(undoSnapshot)
    writeStoredDraft(undoSnapshot)
    setUndoSnapshot(null)
  }

  function handleContinueSubmit() {
    setReceipt(null)
    setStatus({ kind: 'idle', message: '' })
    window.requestAnimationFrame(() => {
      formHeadingRef.current?.focus()
    })
  }

  async function submit(values: FriendLinkFields) {
    if (submittingRef.current) return
    submittingRef.current = true
    setPending(true)
    setStatus({ kind: 'idle', message: '' })

    const trimmedValues: FriendLinkFields = {
      siteName: values.siteName.trim(),
      url: normalizeFriendLinkUrl(values.url),
      description: values.description.trim(),
      email: values.email.trim(),
    }

    const payload = {
      ...trimmedValues,
      companyFax: honeypotRef.current?.value ?? '',
    }

    try {
      const response = await fetch('/api/friend-links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const result = (await response.json().catch(() => null)) as {
        status?: string
        message?: string
        retryAfterSeconds?: number
      } | null

      if (response.ok) {
        clearStoredDraft()
        setDraftRestored(false)
        setUndoSnapshot(null)
        reset(defaultFormValues)
        if (honeypotRef.current) honeypotRef.current.value = ''
        setReceipt({
          siteName: trimmedValues.siteName,
          url: trimmedValues.url,
          message:
            result?.message ?? '申请已送达，审核通过后会展示在友情链接页。',
        })
      } else if (response.status === 429) {
        const fallbackWait = result?.retryAfterSeconds
          ? `提交过于频繁，请约 ${Math.max(1, Math.ceil(result.retryAfterSeconds / 60))} 分钟后再试。`
          : '每小时最多提交 3 次，请稍后再试。'
        setStatus({
          kind: 'limited',
          message: result?.message ?? fallbackWait,
          showMailFallback: true,
        })
      } else if (response.status >= 500) {
        setStatus({
          kind: 'error',
          message:
            result?.message ??
            '服务暂时开小差了，已保留当前填写内容，请稍后重试。',
          showMailFallback: true,
        })
      } else {
        setStatus({
          kind: 'error',
          message: result?.message ?? '请检查站名、链接、简介和邮箱格式后重试。',
        })
      }
    } catch {
      setStatus({
        kind: 'error',
        message: '网络暂时不可用，已为你保留当前填写内容，请检查网络后重试。',
      })
    } finally {
      submittingRef.current = false
      setPending(false)
    }
  }

  function submitCurrentForm(event?: React.FormEvent<HTMLFormElement>) {
    const rawUrl = getValues('url')
    const normalizedUrl = normalizeFriendLinkUrl(rawUrl)
    if (normalizedUrl !== rawUrl) {
      setValue('url', normalizedUrl, {
        shouldDirty: true,
        shouldValidate: false,
      })
    }
    const runner = handleSubmit(submit, () => {
      setStatus({ kind: 'idle', message: '' })
    })
    return runner(event)
  }

  function handleTextareaKeyDown(
    event: React.KeyboardEvent<HTMLTextAreaElement>
  ) {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault()
      void trigger().then((valid) => {
        if (valid) void submitCurrentForm()
      })
    }
  }

  if (receipt) {
    return (
      <section
        aria-labelledby="friend-link-receipt-heading"
        className="rounded-2xl border border-zinc-200 bg-white/85 p-6 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900/60"
      >
        <div className="flex items-start gap-3.5">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-700/10 text-emerald-700 ring-1 ring-emerald-700/20 dark:bg-emerald-400/10 dark:text-emerald-400 dark:ring-emerald-400/25">
            <CheckCircle2 aria-hidden="true" className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2
              id="friend-link-receipt-heading"
              ref={receiptHeadingRef}
              tabIndex={-1}
              className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
            >
              已收到你的友链申请
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-pretty text-zinc-600 dark:text-zinc-400">
              已收到站点
              <strong className="mx-1 font-semibold text-zinc-900 dark:text-zinc-100">
                「{receipt.siteName}」
              </strong>
              （
              <span translate="no" className="break-all font-mono text-xs">
                {receipt.url}
              </span>
              ）的互链申请。{receipt.message}
              如需核实站点信息或通知审核结果，我会通过你留下的邮箱回复。
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-zinc-200/80 pt-5 dark:border-zinc-800">
          <Button
            type="button"
            variant="download"
            onClick={handleContinueSubmit}
            className="min-h-11 touch-manipulation rounded-xl px-5"
          >
            继续申请其他站点
          </Button>
          <Button
            asChild
            variant="outline"
            className="min-h-11 touch-manipulation rounded-xl px-5"
          >
            <a href="#approved-friend-links">
              <span>查看已审核名单</span>
              <ArrowUp aria-hidden="true" className="size-4 shrink-0" />
            </a>
          </Button>
        </div>
      </section>
    )
  }

  const siteNameId = `${fieldId}-siteName`
  const urlId = `${fieldId}-url`
  const descriptionId = `${fieldId}-description`
  const emailId = `${fieldId}-email`

  return (
    <section
      aria-labelledby="friend-link-application-heading"
      className="rounded-2xl border border-zinc-200 bg-white/85 p-5 sm:p-7 dark:border-zinc-800 dark:bg-zinc-900/60"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-zinc-200/80 pb-4 dark:border-zinc-800">
        <div className="min-w-0">
          <h2
            id="friend-link-application-heading"
            ref={formHeadingRef}
            tabIndex={-1}
            className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
          >
            填写申请信息
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            带 <RequiredMark /> 为必填项
            {draftRestored && hasUnsavedInput ? ' · 已自动恢复未提交草稿' : ''}
          </p>
        </div>

        {showUndoClear ? (
          <button
            type="button"
            onClick={handleUndoClear}
            className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg border border-emerald-700/30 bg-emerald-700/5 px-3 text-xs font-medium text-emerald-700 transition-colors hover:bg-emerald-700/10 sm:min-h-9 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-300 dark:hover:bg-emerald-400/15"
          >
            <RotateCcw aria-hidden="true" className="size-3.5" />
            <span>撤销清空</span>
          </button>
        ) : hasUnsavedInput ? (
          <button
            type="button"
            disabled={pending}
            onClick={handleClearDraft}
            className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 disabled:pointer-events-none disabled:opacity-50 sm:min-h-9 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <Trash2 aria-hidden="true" className="size-3.5" />
            <span>清空内容</span>
          </button>
        ) : null}
      </div>

      <form
        noValidate
        aria-busy={pending}
        onSubmit={(event) => void submitCurrentForm(event)}
        className="mt-5 space-y-5"
      >
        <FieldGroup className="gap-5">
          <Field data-invalid={Boolean(errors.siteName)}>
            <FieldLabel htmlFor={siteNameId} className="gap-1">
              站名
              <RequiredMark />
            </FieldLabel>
            <Input
              {...register('siteName')}
              id={siteNameId}
              maxLength={80}
              required
              disabled={pending}
              autoComplete="off"
              placeholder="例如：青柠夜栈…"
              aria-invalid={Boolean(errors.siteName)}
              aria-describedby={
                errors.siteName
                  ? `${siteNameId}-hint ${siteNameId}-error`
                  : `${siteNameId}-hint`
              }
            />
            <FieldDescription id={`${siteNameId}-hint`}>
              填写网站对外显示的名称。
            </FieldDescription>
            <FieldError id={`${siteNameId}-error`} errors={[errors.siteName]} />
          </Field>

          <Field data-invalid={Boolean(errors.url)}>
            <FieldLabel htmlFor={urlId} className="gap-1">
              网站链接
              <RequiredMark />
            </FieldLabel>
            <Input
              {...register('url', { onBlur: handleUrlBlur })}
              id={urlId}
              type="url"
              inputMode="url"
              maxLength={2048}
              required
              disabled={pending}
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="https://example.com…"
              aria-invalid={Boolean(errors.url)}
              aria-describedby={
                errors.url ? `${urlId}-hint ${urlId}-error` : `${urlId}-hint`
              }
            />
            <FieldDescription id={`${urlId}-hint`}>
              填写完整站点地址，直接输入域名失焦会自动补全{' '}
              <span translate="no" className="font-mono">
                https://
              </span>
              。
            </FieldDescription>
            <FieldError id={`${urlId}-error`} errors={[errors.url]} />
          </Field>

          <Field data-invalid={Boolean(errors.description)}>
            <FieldLabel htmlFor={descriptionId} className="gap-1">
              简介
              <RequiredMark />
            </FieldLabel>
            <Textarea
              {...register('description')}
              id={descriptionId}
              rows={3}
              maxLength={descriptionLimit}
              required
              disabled={pending}
              placeholder="一句话介绍网站的主题或主要更新方向…"
              onKeyDown={handleTextareaKeyDown}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={
                errors.description
                  ? `${descriptionId}-meta ${descriptionId}-error`
                  : `${descriptionId}-meta`
              }
              className="field-sizing-content min-h-[calc(3lh+1.5rem+2px)] resize-none"
            />
            <div
              id={`${descriptionId}-meta`}
              className="flex items-start justify-between gap-3 text-xs leading-relaxed"
            >
              <span className="text-zinc-600 dark:text-zinc-400">
                <span className="hidden sm:inline">
                  简单介绍网站主题；支持{' '}
                  <kbd className="font-mono text-[11px]">⌘/Ctrl+Enter</kbd>{' '}
                  快速提交。
                </span>
                <span className="sm:hidden">
                  简单介绍网站主题，展示时建议控制在 2 行内。
                </span>
              </span>
              <span
                className={cn(
                  'shrink-0 tabular-nums',
                  descriptionLength >= descriptionLimit
                    ? 'font-medium text-rose-700 dark:text-rose-300'
                    : descriptionLength >= 215
                      ? 'font-medium text-amber-700 dark:text-amber-300'
                      : 'text-zinc-500 dark:text-zinc-400'
                )}
              >
                {descriptionLength} / {descriptionLimit} 字
              </span>
            </div>
            <FieldError
              id={`${descriptionId}-error`}
              errors={[errors.description]}
            />
          </Field>

          <Field data-invalid={Boolean(errors.email)}>
            <FieldLabel htmlFor={emailId} className="gap-1">
              联系邮箱
              <RequiredMark />
            </FieldLabel>
            <Input
              {...register('email')}
              id={emailId}
              type="email"
              inputMode="email"
              maxLength={254}
              required
              disabled={pending}
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="you@example.com…"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={
                errors.email
                  ? `${emailId}-hint ${emailId}-error`
                  : `${emailId}-hint`
              }
            />
            <FieldDescription id={`${emailId}-hint`}>
              仅用于审核核实或回复，不会公开展示。
            </FieldDescription>
            <FieldError id={`${emailId}-error`} errors={[errors.email]} />
          </Field>
        </FieldGroup>

        {/* 反垃圾蜜罐：避开常见字段名 website，降低浏览器自动填充误伤 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
        >
          <label htmlFor={`${fieldId}-company-fax`}>请留空此项</label>
          <input
            id={`${fieldId}-company-fax`}
            ref={honeypotRef}
            name="companyFax"
            tabIndex={-1}
            autoComplete="new-password"
          />
        </div>

        <div className="space-y-3 pt-1">
          <Button
            type="submit"
            variant="download"
            disabled={pending}
            aria-busy={pending}
            className="h-12 w-full touch-manipulation rounded-xl text-sm"
          >
            {pending ? (
              <>
                <Loader2
                  aria-hidden="true"
                  className="size-4 motion-safe:animate-spin"
                />
                <span>正在提交…</span>
              </>
            ) : (
              '提交申请'
            )}
          </Button>

          {status.kind !== 'idle' ? (
            <Alert
              ref={statusAlertRef}
              tabIndex={-1}
              role="alert"
              variant={status.kind === 'limited' ? 'warning' : 'error'}
              className="flex items-start gap-2.5 px-3.5 py-3 text-sm leading-relaxed"
            >
              <AlertCircle
                aria-hidden="true"
                className={cn(
                  'mt-0.5 size-4 shrink-0',
                  status.kind === 'limited'
                    ? 'text-amber-700 dark:text-amber-300'
                    : 'text-rose-700 dark:text-rose-300'
                )}
              />
              <div className="min-w-0 flex-1 space-y-1">
                <p>{status.message}</p>
                {status.showMailFallback ? (
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    也可以直接发邮件至{' '}
                    <a
                      href="mailto:hi@reidliao.dev"
                      className="font-medium text-emerald-700 underline decoration-emerald-700/40 underline-offset-4 hover:text-emerald-800 dark:text-emerald-400 dark:decoration-emerald-400/40 dark:hover:text-emerald-300"
                    >
                      hi@reidliao.dev
                    </a>
                    。
                  </p>
                ) : null}
              </div>
            </Alert>
          ) : null}
        </div>
      </form>
    </section>
  )
}
