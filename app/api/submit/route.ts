import { Ratelimit } from '@upstash/ratelimit'
import { type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { submissionSchema } from '~/app/(main)/submit/submission-schema'
import { emailConfig } from '~/config/email'
import { resend } from '~/lib/mail'
import { redis } from '~/lib/redis'
import { getTrustedProxyIp } from '~/lib/trusted-proxy-ip'

const ratelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(3, '1 h'),
  analytics: true,
  prefix: 'submit-recommendation',
})

export async function POST(req: NextRequest) {
  try {
    const payload: unknown = await req.json()
    const honeypotTriggered =
      payload &&
      typeof payload === 'object' &&
      [
        'website' in payload ? payload.website : undefined,
        'companyFax' in payload ? payload.companyFax : undefined,
      ].some((value) => typeof value === 'string' && value.trim().length > 0)
    if (honeypotTriggered) {
      return NextResponse.json({ status: 'success', message: '投稿已送达，感谢推荐！' })
    }
    const input = submissionSchema.parse(payload)

    const ip = getTrustedProxyIp(req) ?? 'unknown'
    const { success, reset } = await ratelimit.limit(ip)
    if (!success) {
      const retryAfterSeconds = Math.max(1, Math.ceil((reset - Date.now()) / 1000))
      const retryAfterMinutes = Math.max(1, Math.ceil(retryAfterSeconds / 60))
      return NextResponse.json(
        {
          status: 'rate-limited',
          retryAfterSeconds,
          message: `提交过于频繁，请约 ${retryAfterMinutes} 分钟后再试，或直接发邮件至 hi@reidliao.dev。`,
        },
        {
          status: 429,
          headers: { 'Retry-After': String(retryAfterSeconds) },
        }
      )
    }

    const details = [
      `类型：${input.type}`,
      `名称：${input.name}`,
      `介绍：${input.introduction}`,
      `链接：${input.url}`,
      `投稿人：${input.nickname}`,
      ...(input.email ? [`投稿人邮箱（仅用于核实或通知，不公开）：${input.email}`] : []),
    ]
    const { error } = await resend.emails.send({
      from: emailConfig.from,
      to: 'hi@reidliao.dev',
      replyTo: input.email || 'hi@reidliao.dev',
      subject: `投稿推荐：${input.name}`,
      text: details.join('\n'),
    })
    if (error) throw new Error(error.message)

    return NextResponse.json({ status: 'success', message: '投稿已送达，感谢推荐！' })
  } catch (error) {
    if (error instanceof z.ZodError || error instanceof SyntaxError) {
      return NextResponse.json(
        { status: 'invalid', message: '请检查填写内容和链接格式后重试。' },
        { status: 400 }
      )
    }
    console.error('[SubmitRecommendation]', error)
    return NextResponse.json(
      { status: 'error', message: '暂时无法提交，请稍后再试或直接邮件联系我。' },
      { status: 500 }
    )
  }
}
