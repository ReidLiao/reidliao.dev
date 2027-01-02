import { Ratelimit } from '@upstash/ratelimit'
import { type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { friendLinkFieldsSchema } from '~/app/(main)/links/application-schema'
import { emailConfig } from '~/config/email'
import { resend } from '~/lib/mail'
import { redis } from '~/lib/redis'
import { getTrustedProxyIp } from '~/lib/trusted-proxy-ip'

const ratelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(3, '1 h'),
  analytics: true,
  prefix: 'friend-link-application',
})

const successMessage = '申请已送达，审核通过后会展示在友情链接页。'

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
      return NextResponse.json({ status: 'success', message: successMessage })
    }

    const input = friendLinkFieldsSchema.parse(payload)

    const ip = getTrustedProxyIp(req) ?? 'unknown'
    const { success, reset } = await ratelimit.limit(ip)
    if (!success) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((reset - Date.now()) / 1000)
      )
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

    const { error } = await resend.emails.send({
      from: emailConfig.from,
      to: 'hi@reidliao.dev',
      replyTo: input.email,
      subject: `友情链接申请：${input.siteName}`,
      text: [
        `站名：${input.siteName}`,
        `链接：${input.url}`,
        `简介：${input.description}`,
        `联系邮箱：${input.email}`,
      ].join('\n'),
    })
    if (error) throw new Error(error.message)

    return NextResponse.json({ status: 'success', message: successMessage })
  } catch (error) {
    if (error instanceof z.ZodError || error instanceof SyntaxError) {
      return NextResponse.json(
        { status: 'invalid', message: '请检查站名、链接、简介和邮箱格式。' },
        { status: 400 }
      )
    }
    console.error('[FriendLinkApplication]', error)
    return NextResponse.json(
      {
        status: 'error',
        message: '暂时无法提交，请稍后重试或直接邮件联系我。',
      },
      { status: 500 }
    )
  }
}
