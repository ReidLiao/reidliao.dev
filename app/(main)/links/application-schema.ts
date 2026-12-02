import { z } from 'zod'

export const descriptionLimit = 240

export const friendLinkFieldsSchema = z.object({
  siteName: z.string().trim().min(1, '请填写站名。').max(80, '站名最多 80 字。'),
  url: z.string().trim().min(1, '请填写网站链接。').url('请输入有效的网站链接。')
    .max(2048, '链接最多 2048 个字符。').refine((value) => /^https?:\/\//i.test(value), '链接须以 https:// 或 http:// 开头。'),
  description: z.string().trim().min(1, '请填写网站简介。').max(descriptionLimit, '简介最多 240 字。'),
  email: z.string().trim().min(1, '请填写联系邮箱。').email('请输入有效的邮箱地址。').max(254, '邮箱最多 254 个字符。'),
})

export type FriendLinkFields = z.input<typeof friendLinkFieldsSchema>
