'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import React from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'

import { Button } from '~/components/shadcn/button'
import { Card } from '~/components/shadcn/card'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '~/components/shadcn/field'
import { Input } from '~/components/shadcn/input'
import { RadioGroup, RadioGroupItem } from '~/components/shadcn/radio-group'
import { Textarea } from '~/components/shadcn/textarea'

import { introductionLimit, recommendationTypes, submissionSchema, type SubmissionValues } from './submission-schema'

const fields = [
  { name: 'name', label: '名称', description: '填写软件或资源的正式名称。', placeholder: '软件或资源名称', maxLength: 100 },
  { name: 'introduction', label: '一句话介绍', description: '简述它的用途或值得推荐的地方。', placeholder: '它解决什么问题，或有什么值得推荐的地方？', maxLength: introductionLimit },
  { name: 'url', label: '官网或下载链接', description: '优先提供官网链接，支持 HTTPS 或 HTTP。', placeholder: 'https://', maxLength: 2048, type: 'url' },
  { name: 'nickname', label: '投稿人昵称', description: '填写你希望使用的称呼。', placeholder: '怎么称呼你？', maxLength: 80 },
  { name: 'email', label: '邮箱（选填）', description: '仅用于核实或通知，不会公开。', placeholder: 'you@example.com', maxLength: 254, type: 'email' },
] as const

const invalidControlStyles = 'aria-invalid:border-rose-600 dark:aria-invalid:border-rose-400'

export function SubmitRecommendationForm() {
  const [status, setStatus] = React.useState<{
    kind: 'success' | 'error' | 'limited' | 'idle'
    message: string
  }>({ kind: 'idle', message: '' })
  const [pending, setPending] = React.useState(false)
  const websiteRef = React.useRef<HTMLInputElement>(null)
  const { control, register, handleSubmit, reset, formState: { errors } } = useForm<SubmissionValues>({
    resolver: zodResolver(submissionSchema, undefined, { raw: true }),
    defaultValues: { type: '软件', name: '', introduction: '', url: '', nickname: '', email: '' },
  })
  const introduction = useWatch({ control, name: 'introduction' })

  async function submit(values: SubmissionValues) {
    setPending(true)
    setStatus({ kind: 'idle', message: '' })
    const payload = { ...values, website: websiteRef.current?.value ?? '' }
    try {
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const result = (await response.json()) as { status?: string; message?: string }
      if (response.ok && result.status === 'success') {
        setStatus({ kind: 'success', message: result.message ?? '投稿已送达，感谢推荐！' })
        reset()
        if (websiteRef.current) websiteRef.current.value = ''
      } else if (response.status === 429) {
        setStatus({ kind: 'limited', message: result.message ?? '每小时最多提交 3 次，请稍后再试。' })
      } else {
        setStatus({ kind: 'error', message: result.message ?? '提交失败，请检查内容后重试。' })
      }
    } catch {
      setStatus({ kind: 'error', message: '网络暂时不可用，请稍后再试。' })
    } finally {
      setPending(false)
    }
  }

  return (
    <Card className="mt-0 w-full max-w-none rounded-3xl bg-white/70 p-5 shadow-xs shadow-zinc-900/5 dark:bg-zinc-900/60 sm:p-8">
      <form noValidate onSubmit={(event) => handleSubmit(submit, () => setStatus({ kind: 'idle', message: '' }))(event)}>
        <fieldset className="min-w-0" disabled={pending}>
          <legend className="sr-only">投稿内容</legend>
          <FieldGroup>
            <Controller
              control={control}
              name="type"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <span id="recommendation-type-label" className="text-sm leading-snug font-medium text-zinc-800 dark:text-zinc-200">
                    类型 <span aria-hidden="true" className="text-rose-600">*</span>
                  </span>
                  <RadioGroup
                    name={field.name}
                    value={field.value}
                    onValueChange={field.onChange}
                    onBlur={field.onBlur}
                    disabled={pending}
                    required
                    aria-labelledby="recommendation-type-label"
                    aria-describedby={fieldState.invalid ? 'recommendation-type-help recommendation-type-error' : 'recommendation-type-help'}
                    aria-invalid={fieldState.invalid}
                    className="flex flex-wrap"
                  >
                    {recommendationTypes.map((type, index) => (
                      <FieldLabel
                        key={type}
                        htmlFor={`recommendation-type-${index}`}
                        className="min-h-11 cursor-pointer rounded-full border border-zinc-300 bg-white px-5 font-normal has-data-[state=checked]:border-emerald-700 dark:border-zinc-700 dark:bg-zinc-900 dark:has-data-[state=checked]:border-emerald-400"
                      >
                        <RadioGroupItem id={`recommendation-type-${index}`} value={type} ref={index === 0 ? field.ref : undefined} />
                        {type}
                      </FieldLabel>
                    ))}
                  </RadioGroup>
                  <FieldDescription id="recommendation-type-help">选择你要推荐的软件或资源。</FieldDescription>
                  <FieldError id="recommendation-type-error" errors={[fieldState.error]} />
                </Field>
              )}
            />
            {fields.map((field) => {
              const { name, label, description, placeholder, maxLength } = field
              const id = `recommendation-${name}`
              const error = errors[name]
              const required = name !== 'email'
              const inputProps = {
                ...register(name),
                id,
                maxLength,
                placeholder,
                required,
                'aria-invalid': Boolean(error),
                'aria-describedby': error ? `${id}-help ${id}-error` : `${id}-help`,
                className: invalidControlStyles,
              }

              return (
                <Field key={name} data-invalid={Boolean(error)}>
                  <FieldLabel htmlFor={id}>
                    {label}
                    {required ? <span aria-hidden="true" className="text-rose-600">*</span> : null}
                  </FieldLabel>
                  {name === 'introduction' ? <Textarea {...inputProps} rows={3} /> : (
                    <Input {...inputProps} type={'type' in field ? field.type : 'text'} autoComplete={name === 'email' ? 'email' : undefined} />
                  )}
                  <div className="flex items-start justify-between gap-3">
                    <FieldDescription id={`${id}-help`}>{description}</FieldDescription>
                    {name === 'introduction' ? (
                      <span className="shrink-0 text-xs leading-relaxed text-zinc-600 tabular-nums dark:text-zinc-400">
                        {introduction.length} / {introductionLimit} 字
                      </span>
                    ) : null}
                  </div>
                  <FieldError id={`${id}-error`} errors={[error]} />
                </Field>
              )
            })}
            <label aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
              留空此项
              <input ref={websiteRef} name="website" tabIndex={-1} autoComplete="off" />
            </label>
            <div className="flex flex-col gap-3">
              <Button type="submit" disabled={pending} className="h-12 w-full rounded-xl bg-zinc-900 px-6 text-sm font-semibold text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300">
                {pending ? '正在提交…' : '提交推荐'}
              </Button>
              <p role="status" aria-live="polite" className={`text-sm ${status.kind === 'success' ? 'text-emerald-700 dark:text-emerald-400' : status.kind === 'idle' ? 'text-zinc-500 dark:text-zinc-400' : 'text-rose-700 dark:text-rose-300'}`}>
                {status.message}
              </p>
            </div>
          </FieldGroup>
        </fieldset>
      </form>
    </Card>
  )
}
