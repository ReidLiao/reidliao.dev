import { z } from 'zod'

export const recommendationTypes = ['软件', '资源'] as const
export const introductionLimit = 300

export const submissionSchema = z.object({
  type: z.enum(recommendationTypes, '请选择软件或资源。'),
  name: z.string().trim().min(1, '请填写名称。').max(100, '名称最多 100 字。'),
  introduction: z.string().trim().min(1, '请填写一句话介绍。').max(introductionLimit, '介绍最多 300 字。'),
  url: z.string().min(1, '请填写官网或下载链接。').url('请输入有效的链接。')
    .max(2048, '链接最多 2048 个字符。').refine((value) => /^https?:\/\//i.test(value), '链接须以 https:// 或 http:// 开头。'),
  nickname: z.string().trim().min(1, '请填写投稿人昵称。').max(80, '昵称最多 80 字。'),
  email: z.union([
    z.string().trim().email('请输入有效的邮箱地址。').max(254, '邮箱最多 254 个字符。'),
    z.literal(''),
  ]).optional(),
})

export type SubmissionValues = z.input<typeof submissionSchema>
