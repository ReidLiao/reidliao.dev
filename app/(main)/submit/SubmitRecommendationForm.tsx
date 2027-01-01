'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, CheckCircle2, Loader2, RotateCcw, Trash2 } from 'lucide-react'
import Link from 'next/link'
import React from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'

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
import { RadioGroup, RadioGroupItem } from '~/components/shadcn/radio-group'
import { Separator } from '~/components/shadcn/separator'
import { Textarea } from '~/components/shadcn/textarea'
import { cn } from '~/lib/utils'

import {
  introductionLimit,
  normalizeRecommendationUrl,
  recommendationTypes,
  submissionSchema,
  type SubmissionValues,
} from './submission-schema'

const DRAFT_STORAGE_KEY = 'reidliao:submit-draft:v1'

const defaultFormValues: SubmissionValues = {
  type: '软件',
  name: '',
  introduction: '',
  url: '',
  nickname: '',
  email: '',
}

type SubmissionReceipt = {
  type: SubmissionValues['type']
  name: string
  hasEmail: boolean
  message: string
}

function hasDraftContent(values: Partial<SubmissionValues>): boolean {
  return Boolean(
    values.name?.trim() ||
      values.introduction?.trim() ||
      values.url?.trim() ||
      values.nickname?.trim() ||
      values.email?.trim() ||
      (values.type && values.type !== defaultFormValues.type)
  )
}

function readStoredDraft(): SubmissionValues | null {
  try {
    const raw = window.sessionStorage.getItem(DRAFT_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<SubmissionValues>
    const type =
      recommendationTypes.find((item) => item === parsed.type) ??
      defaultFormValues.type
    const draft: SubmissionValues = {
      type,
      name: typeof parsed.name === 'string' ? parsed.name : '',
      introduction:
        typeof parsed.introduction === 'string' ? parsed.introduction : '',
      url: typeof parsed.url === 'string' ? parsed.url : '',
      nickname: typeof parsed.nickname === 'string' ? parsed.nickname : '',
      email: typeof parsed.email === 'string' ? parsed.email : '',
    }
    return hasDraftContent(draft) ? draft : null
  } catch {
    return null
  }
}

function writeStoredDraft(values: SubmissionValues) {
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

function SectionGroupHeader({
  index,
  title,
}: {
  index: string
  title: string
}) {
  return (
    <div className="flex items-baseline gap-2">
      <span className="font-mono text-xs font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
        {index}
      </span>
      <h3 className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
        {title}
      </h3>
    </div>
  )
}

export function SubmitRecommendationForm() {
  const [status, setStatus] = React.useState<{
    kind: 'error' | 'limited' | 'idle'
    message: string
    showMailFallback?: boolean
  }>({ kind: 'idle', message: '' })
  const [receipt, setReceipt] = React.useState<SubmissionReceipt | null>(null)
  const [pending, setPending] = React.useState(false)
  const [draftHydrated, setDraftHydrated] = React.useState(false)
  const [draftRestored, setDraftRestored] = React.useState(false)
  const [undoSnapshot, setUndoSnapshot] =
    React.useState<SubmissionValues | null>(null)

  const submittingRef = React.useRef(false)
  const honeypotRef = React.useRef<HTMLInputElement>(null)
  const statusAlertRef = React.useRef<HTMLDivElement>(null)
  const receiptHeadingRef = React.useRef<HTMLHeadingElement>(null)
  const formHeadingRef = React.useRef<HTMLHeadingElement>(null)

  const {
    control,
    register,
    handleSubmit,
    reset,
    getValues,
    setValue,
    trigger,
    formState: { errors },
  } = useForm<SubmissionValues>({
    resolver: zodResolver(submissionSchema, undefined, { raw: true }),
    defaultValues: defaultFormValues,
  })

  const watchedValues = useWatch({ control })
  const introductionLength = watchedValues.introduction?.length ?? 0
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
      type: watchedValues.type ?? defaultFormValues.type,
      name: watchedValues.name ?? '',
      introduction: watchedValues.introduction ?? '',
      url: watchedValues.url ?? '',
      nickname: watchedValues.nickname ?? '',
      email: watchedValues.email ?? '',
    })
  }, [
    draftHydrated,
    watchedValues.email,
    watchedValues.introduction,
    watchedValues.name,
    watchedValues.nickname,
    watchedValues.type,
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
    const normalized = normalizeRecommendationUrl(rawValue)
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

  async function submit(values: SubmissionValues) {
    if (submittingRef.current) return
    submittingRef.current = true
    setPending(true)
    setStatus({ kind: 'idle', message: '' })

    const trimmedValues: SubmissionValues = {
      type: values.type,
      name: values.name.trim(),
      introduction: values.introduction.trim(),
      url: normalizeRecommendationUrl(values.url),
      nickname: values.nickname.trim(),
      email: values.email?.trim() ?? '',
    }

    const payload = {
      ...trimmedValues,
      companyFax: honeypotRef.current?.value ?? '',
    }

    try {
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const result = (await response.json().catch(() => null)) as {
        status?: string
        message?: string
        retryAfterSeconds?: number
      } | null

      if (response.ok && result?.status === 'success') {
        clearStoredDraft()
        setDraftRestored(false)
        setUndoSnapshot(null)
        reset(defaultFormValues)
        if (honeypotRef.current) honeypotRef.current.value = ''
        setReceipt({
          type: trimmedValues.type,
          name: trimmedValues.name,
          hasEmail: Boolean(trimmedValues.email),
          message: result.message ?? '投稿已送达，感谢推荐！',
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
            result?.message ?? '服务暂时开小差了，已保留当前填写内容，请稍后重试。',
          showMailFallback: true,
        })
      } else {
        setStatus({
          kind: 'error',
          message: result?.message ?? '请检查填写内容和链接格式后重试。',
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
    const normalizedUrl = normalizeRecommendationUrl(rawUrl)
    if (normalizedUrl !== rawUrl) {
      setValue('url', normalizedUrl, { shouldDirty: true, shouldValidate: false })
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
        aria-labelledby="submit-receipt-heading"
        className="rounded-2xl border border-zinc-200 bg-white/85 p-6 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900/60"
      >
        <div className="flex items-start gap-3.5">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-700/10 text-emerald-700 ring-1 ring-emerald-700/20 dark:bg-emerald-400/10 dark:text-emerald-400 dark:ring-emerald-400/25">
            <CheckCircle2 aria-hidden="true" className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2
              id="submit-receipt-heading"
              ref={receiptHeadingRef}
              tabIndex={-1}
              className="text-lg font-semibold tracking-tight text-zinc-900 outline-hidden dark:text-zinc-100"
            >
              已收到你的推荐
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-pretty text-zinc-600 dark:text-zinc-400">
              感谢推荐
              <strong className="mx-1 font-semibold text-zinc-900 dark:text-zinc-100">
                「{receipt.name}」
              </strong>
              （{receipt.type}
              ）。我会在 7 个工作日内亲自体验核实，合适的内容会写成文章或收录进资源页。
              {receipt.hasEmail
                ? ' 如有核实或收录进展，会通过你留下的邮箱通知。'
                : ''}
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
            继续推荐其他内容
          </Button>
          <Button
            asChild
            variant="outline"
            className="min-h-11 touch-manipulation rounded-xl px-5"
          >
            <Link href="/resources">逛逛资源页 →</Link>
          </Button>
        </div>
      </section>
    )
  }

  return (
    <section
      aria-labelledby="submit-form-heading"
      className="rounded-2xl border border-zinc-200 bg-white/85 p-5 sm:p-7 dark:border-zinc-800 dark:bg-zinc-900/60"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-zinc-200/80 pb-4 dark:border-zinc-800">
        <div className="min-w-0">
          <h2
            id="submit-form-heading"
            ref={formHeadingRef}
            tabIndex={-1}
            className="text-base font-semibold tracking-tight text-zinc-900 outline-hidden dark:text-zinc-100"
          >
            填写推荐信息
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
        className="mt-5"
      >
        <div className="space-y-6">
          {/* 01 推荐内容 */}
          <div className="space-y-4">
            <SectionGroupHeader index="01" title="推荐内容" />
            <FieldGroup className="gap-5">
              <Controller
                control={control}
                name="type"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <span
                      id="recommendation-type-label"
                      className="flex w-fit items-center gap-1 text-sm leading-snug font-medium text-zinc-800 dark:text-zinc-200"
                    >
                      类型
                      <RequiredMark />
                    </span>
                    <RadioGroup
                      name={field.name}
                      value={field.value}
                      onValueChange={field.onChange}
                      onBlur={field.onBlur}
                      disabled={pending}
                      required
                      aria-labelledby="recommendation-type-label"
                      aria-describedby={
                        fieldState.invalid
                          ? 'recommendation-type-help recommendation-type-error'
                          : 'recommendation-type-help'
                      }
                      aria-invalid={fieldState.invalid}
                      className="flex flex-wrap gap-3"
                    >
                      {recommendationTypes.map((type, index) => (
                        <FieldLabel
                          key={type}
                          htmlFor={`recommendation-type-${index}`}
                          className="min-h-11 touch-manipulation cursor-pointer rounded-full border border-zinc-300 bg-white px-5 font-normal text-zinc-700 transition-colors hover:border-zinc-400 has-data-[state=checked]:border-emerald-700 has-data-[state=checked]:bg-emerald-700/5 has-data-[state=checked]:font-medium has-data-[state=checked]:text-emerald-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-600 dark:has-data-[state=checked]:border-emerald-400 dark:has-data-[state=checked]:bg-emerald-400/10 dark:has-data-[state=checked]:text-emerald-200"
                        >
                          <RadioGroupItem
                            id={`recommendation-type-${index}`}
                            value={type}
                            ref={index === 0 ? field.ref : undefined}
                          />
                          {type}
                        </FieldLabel>
                      ))}
                    </RadioGroup>
                    <FieldDescription id="recommendation-type-help">
                      软件含客户端、CLI 或自建开源工具；资源含文档、教程或公开授权素材。
                    </FieldDescription>
                    <FieldError
                      id="recommendation-type-error"
                      errors={[fieldState.error]}
                    />
                  </Field>
                )}
              />

              <Field data-invalid={Boolean(errors.name)}>
                <FieldLabel htmlFor="recommendation-name" className="gap-1">
                  名称
                  <RequiredMark />
                </FieldLabel>
                <Input
                  {...register('name')}
                  id="recommendation-name"
                  maxLength={100}
                  required
                  disabled={pending}
                  autoComplete="off"
                  placeholder="例如：Dockge、Obsidian…"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={
                    errors.name ? 'recommendation-name-error' : undefined
                  }
                />
                <FieldError
                  id="recommendation-name-error"
                  errors={[errors.name]}
                />
              </Field>

              <Field data-invalid={Boolean(errors.introduction)}>
                <FieldLabel
                  htmlFor="recommendation-introduction"
                  className="gap-1"
                >
                  一句话介绍
                  <RequiredMark />
                </FieldLabel>
                <Textarea
                  {...register('introduction')}
                  id="recommendation-introduction"
                  rows={3}
                  maxLength={introductionLimit}
                  required
                  disabled={pending}
                  placeholder="它解决什么问题，或你最喜欢它哪一点…"
                  onKeyDown={handleTextareaKeyDown}
                  aria-invalid={Boolean(errors.introduction)}
                  aria-describedby={
                    errors.introduction
                      ? 'recommendation-introduction-meta recommendation-introduction-error'
                      : 'recommendation-introduction-meta'
                  }
                  className="field-sizing-content min-h-[calc(3lh+1.5rem+2px)] resize-none"
                />
                <div
                  id="recommendation-introduction-meta"
                  className="flex items-center justify-between gap-3 text-xs leading-relaxed"
                >
                  <span className="hidden text-zinc-500 sm:inline dark:text-zinc-400">
                    支持{' '}
                    <kbd className="font-mono text-[11px]">⌘/Ctrl+Enter</kbd>{' '}
                    快速提交
                  </span>
                  <span
                    className={cn(
                      'ml-auto shrink-0 tabular-nums',
                      introductionLength >= introductionLimit
                        ? 'font-medium text-rose-700 dark:text-rose-300'
                        : introductionLength >= 270
                          ? 'font-medium text-amber-700 dark:text-amber-300'
                          : 'text-zinc-500 dark:text-zinc-400'
                    )}
                  >
                    {introductionLength} / {introductionLimit} 字
                  </span>
                </div>
                <FieldError
                  id="recommendation-introduction-error"
                  errors={[errors.introduction]}
                />
              </Field>

              <Field data-invalid={Boolean(errors.url)}>
                <FieldLabel htmlFor="recommendation-url" className="gap-1">
                  官网或下载链接
                  <RequiredMark />
                </FieldLabel>
                <Input
                  {...register('url', { onBlur: handleUrlBlur })}
                  id="recommendation-url"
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
                    errors.url
                      ? 'recommendation-url-help recommendation-url-error'
                      : 'recommendation-url-help'
                  }
                />
                <FieldDescription id="recommendation-url-help">
                  优先填写官网链接，直接输入域名失焦会自动补全{' '}
                  <span translate="no" className="font-mono">
                    https://
                  </span>
                  。
                </FieldDescription>
                <FieldError
                  id="recommendation-url-error"
                  errors={[errors.url]}
                />
              </Field>
            </FieldGroup>
          </div>

          <Separator />

          {/* 02 投稿人信息 */}
          <div className="space-y-4">
            <SectionGroupHeader index="02" title="投稿人信息" />
            <div className="grid gap-5 sm:grid-cols-2 sm:items-start">
              <Field data-invalid={Boolean(errors.nickname)}>
                <FieldLabel
                  htmlFor="recommendation-nickname"
                  className="gap-1"
                >
                  投稿人昵称
                  <RequiredMark />
                </FieldLabel>
                <Input
                  {...register('nickname')}
                  id="recommendation-nickname"
                  maxLength={80}
                  required
                  disabled={pending}
                  autoComplete="nickname"
                  placeholder="怎么称呼你…"
                  aria-invalid={Boolean(errors.nickname)}
                  aria-describedby={
                    errors.nickname
                      ? 'recommendation-nickname-help recommendation-nickname-error'
                      : 'recommendation-nickname-help'
                  }
                />
                <FieldDescription id="recommendation-nickname-help">
                  可能会在文章或资源页署名展示。
                </FieldDescription>
                <FieldError
                  id="recommendation-nickname-error"
                  errors={[errors.nickname]}
                />
              </Field>

              <Field data-invalid={Boolean(errors.email)}>
                <FieldLabel htmlFor="recommendation-email" className="gap-1">
                  邮箱
                  <span className="text-xs font-normal text-zinc-500 dark:text-zinc-400">
                    （选填）
                  </span>
                </FieldLabel>
                <Input
                  {...register('email')}
                  id="recommendation-email"
                  type="email"
                  inputMode="email"
                  maxLength={254}
                  disabled={pending}
                  autoComplete="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder="you@example.com…"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email
                      ? 'recommendation-email-help recommendation-email-error'
                      : 'recommendation-email-help'
                  }
                />
                <FieldDescription id="recommendation-email-help">
                  仅用于核实或通知，不会公开。
                </FieldDescription>
                <FieldError
                  id="recommendation-email-error"
                  errors={[errors.email]}
                />
              </Field>
            </div>
          </div>

          {/* 反垃圾蜜罐：避开常见字段名 website，降低浏览器自动填充误伤 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
          >
            <label htmlFor="recommendation-company-fax">留空此项</label>
            <input
              id="recommendation-company-fax"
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
                '提交推荐'
              )}
            </Button>

            {status.kind !== 'idle' ? (
              <Alert
                ref={statusAlertRef}
                tabIndex={-1}
                role="alert"
                variant={status.kind === 'limited' ? 'warning' : 'error'}
                className="flex items-start gap-2.5 px-3.5 py-3 text-sm leading-relaxed outline-hidden"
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
        </div>
      </form>
    </section>
  )
}
