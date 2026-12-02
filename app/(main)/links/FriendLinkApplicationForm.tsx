'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import React from 'react'
import { useForm, useWatch } from 'react-hook-form'

import { Alert } from '~/components/shadcn/alert'
import { Button } from '~/components/shadcn/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '~/components/shadcn/field'
import { Input } from '~/components/shadcn/input'
import { Textarea } from '~/components/shadcn/textarea'

import { descriptionLimit, type FriendLinkFields, friendLinkFieldsSchema } from './application-schema'

const fields = [
  { name: 'siteName', label: '站名', hint: '填写网站对外显示的名称。', maxLength: 80, autoComplete: 'organization' },
  { name: 'url', label: '网站链接', hint: '填写以 https:// 或 http:// 开头的完整链接。', maxLength: 2048, type: 'url', placeholder: 'https://' },
  { name: 'description', label: '简介', hint: '简单介绍网站的主题或主要内容。', maxLength: descriptionLimit },
  { name: 'email', label: '联系邮箱', hint: '仅用于核实或回复，不会公开。', maxLength: 254, type: 'email', autoComplete: 'email' },
] as const

const fieldStyles = 'aria-invalid:border-rose-600 dark:aria-invalid:border-rose-400'

export function FriendLinkApplicationForm() {
  const fieldId = React.useId()
  const websiteRef = React.useRef<HTMLInputElement>(null)
  const [message, setMessage] = React.useState('')
  const [status, setStatus] = React.useState<'idle' | 'success' | 'error'>('idle')
  const [pending, setPending] = React.useState(false)
  const { control, register, reset, handleSubmit, formState: { errors } } = useForm<FriendLinkFields>({
    resolver: zodResolver(friendLinkFieldsSchema, undefined, { raw: true }),
    defaultValues: { siteName: '', url: '', description: '', email: '' },
  })
  const description = useWatch({ control, name: 'description' })

  async function submit(values: FriendLinkFields) {
    const data = { ...values, website: websiteRef.current?.value ?? '' }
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
      reset()
      if (websiteRef.current) websiteRef.current.value = ''
    } catch (error) {
      setStatus('error')
      setMessage(error instanceof Error ? error.message : '网络暂时不可用，请稍后重试。')
    } finally {
      setPending(false)
    }
  }

  return (
    <form noValidate onSubmit={(event) => handleSubmit(submit, () => setMessage(''))(event)} className="space-y-4">
      <FieldGroup className="gap-4">
        {fields.map((field) => {
          const { name, label, hint, maxLength } = field
          const id = `${fieldId}-${name}`
          const error = errors[name]
          const fieldProps = {
            ...register(name),
            id,
            required: true,
            maxLength,
            'aria-invalid': Boolean(error),
            'aria-describedby': error ? `${id}-hint ${id}-error` : `${id}-hint`,
          }

          return (
            <Field key={name} data-invalid={Boolean(error)}>
              <FieldLabel htmlFor={id}>{label}</FieldLabel>
              {name === 'description' ? (
                <Textarea {...fieldProps} rows={3} className={`${fieldStyles} field-sizing-content min-h-[calc(3lh+1.5rem+2px)] resize-none`} />
              ) : (
                <Input
                  {...fieldProps}
                  className={fieldStyles}
                  type={'type' in field ? field.type : 'text'}
                  autoComplete={'autoComplete' in field ? field.autoComplete : undefined}
                  placeholder={'placeholder' in field ? field.placeholder : undefined}
                />
              )}
              <div className="flex items-start justify-between gap-3">
                <FieldDescription id={`${id}-hint`}>{hint}</FieldDescription>
                {name === 'description' ? (
                  <span className="shrink-0 text-xs leading-relaxed text-zinc-600 tabular-nums dark:text-zinc-400">
                    {description.length} / {descriptionLimit} 字
                  </span>
                ) : null}
              </div>
              <FieldError id={`${id}-error`} errors={[error]} />
            </Field>
          )
        })}
      </FieldGroup>
      <label aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
        请留空此项
        <input ref={websiteRef} name="website" tabIndex={-1} autoComplete="off" />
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
