import { z } from 'zod'

export const descriptionLimit = 240

const schemePattern = /^[a-z][a-z0-9+.-]*:/i
const bareDomainPattern = /^[^\s/]+\.[^\s/]+(?:\/.*)?$/

export function normalizeFriendLinkUrl(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed || schemePattern.test(trimmed)) return trimmed
  if (bareDomainPattern.test(trimmed)) return `https://${trimmed}`
  return trimmed
}

export const friendLinkFieldsSchema = z.object({
  siteName: z.string().trim().min(1, '请填写站名。').max(80, '站名最多 80 字。'),
  url: z
    .string()
    .trim()
    .min(1, '请填写网站链接。')
    .max(2048, '链接最多 2048 个字符。')
    .superRefine((value, ctx) => {
      if (!/^https?:\/\//i.test(value)) {
        ctx.addIssue({
          code: 'custom',
          message: '链接须以 https:// 或 http:// 开头。',
        })
        return
      }
      if (!z.url().safeParse(value).success) {
        ctx.addIssue({
          code: 'custom',
          message: '请输入有效的网站链接，例如 https://example.com。',
        })
      }
    }),
  description: z
    .string()
    .trim()
    .min(1, '请填写网站简介。')
    .max(descriptionLimit, '简介最多 240 字。'),
  email: z
    .string()
    .trim()
    .min(1, '请填写联系邮箱。')
    .max(254, '邮箱最多 254 个字符。')
    .refine(
      (value) => z.email().safeParse(value).success,
      '请输入有效的邮箱地址。'
    ),
})

export type FriendLinkFields = z.input<typeof friendLinkFieldsSchema>
