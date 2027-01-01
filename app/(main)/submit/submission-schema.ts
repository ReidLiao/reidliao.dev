import { z } from 'zod'

export const recommendationTypes = ['软件', '资源'] as const
export const introductionLimit = 300

const schemePattern = /^[a-z][a-z0-9+.-]*:/i
const bareDomainPattern = /^[^\s/]+\.[^\s/]+(?:\/.*)?$/

export function normalizeRecommendationUrl(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed || schemePattern.test(trimmed)) return trimmed
  if (bareDomainPattern.test(trimmed)) return `https://${trimmed}`
  return trimmed
}

export const submissionSchema = z.object({
  type: z.enum(recommendationTypes, '请选择软件或资源。'),
  name: z.string().trim().min(1, '请填写名称。').max(100, '名称最多 100 字。'),
  introduction: z
    .string()
    .trim()
    .min(1, '请填写一句话介绍。')
    .max(introductionLimit, '介绍最多 300 字。'),
  url: z
    .string()
    .trim()
    .min(1, '请填写官网或下载链接。')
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
          message: '请输入有效的链接，例如 https://example.com。',
        })
      }
    }),
  nickname: z.string().trim().min(1, '请填写投稿人昵称。').max(80, '昵称最多 80 字。'),
  email: z
    .string()
    .trim()
    .max(254, '邮箱最多 254 个字符。')
    .refine(
      (value) => value === '' || z.email().safeParse(value).success,
      '请输入有效的邮箱地址。'
    )
    .optional(),
})

export type SubmissionValues = z.input<typeof submissionSchema>
