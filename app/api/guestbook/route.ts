import { currentUser } from '@clerk/nextjs/server'
import { type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { emailConfig } from '~/config/email'
import { db } from '~/db'
import { type GuestbookDto, GuestbookHashids } from '~/db/dto/guestbook.dto'
import {
  fetchGuestbookMessages,
  GUESTBOOK_PAGE_SIZE,
} from '~/db/queries/guestbook'
import { guestbook } from '~/db/schema'
import NewGuestbookEmail from '~/emails/NewGuestbook'
import { env } from '~/env.mjs'
import { url } from '~/lib'
import { resend } from '~/lib/mail'
import { ratelimit } from '~/lib/redis'
import { getTrustedProxyIp } from '~/lib/trusted-proxy-ip'

const ANONYMOUS_USER_ID = 'anonymous'
const MAX_AUTHED_LENGTH = 600
const MAX_ANONYMOUS_LENGTH = 120

function getKey(id?: string) {
  return `guestbook${id ? `:${id}` : ''}`
}

export async function GET(req: NextRequest) {
  try {
    const rawOffset = req.nextUrl.searchParams.get('offset')
    const offset = rawOffset === null ? 0 : Number(rawOffset)
    if (!Number.isSafeInteger(offset) || offset < 0) {
      return NextResponse.json({ error: '无效的留言分页位置' }, { status: 400 })
    }

    const { success } = await ratelimit.limit(
      getKey(getTrustedProxyIp(req) ?? '')
    )
    if (!success) {
      return NextResponse.json(
        { error: '留言加载过于频繁，请稍后再试' },
        { status: 429 }
      )
    }

    return NextResponse.json(
      await fetchGuestbookMessages({ limit: GUESTBOOK_PAGE_SIZE, offset })
    )
  } catch (error) {
    console.error('[Guestbook GET]', error)
    return NextResponse.json(
      { error: '留言暂时无法加载，请稍后再试' },
      { status: 500 }
    )
  }
}

const SignGuestbookSchema = z.object({
  message: z.string().trim().min(1),
  anonymous: z.boolean().optional(),
})

export async function POST(req: NextRequest) {
  try {
    const user = await currentUser()
    const data = await req.json()
    const { message, anonymous } = SignGuestbookSchema.parse(data)
    const isAnonymous = !user || anonymous === true

    if (isAnonymous && message.length > MAX_ANONYMOUS_LENGTH) {
      return NextResponse.json(
        { error: `匿名留言不能超过 ${MAX_ANONYMOUS_LENGTH} 字` },
        { status: 400 }
      )
    }

    if (!isAnonymous && message.length > MAX_AUTHED_LENGTH) {
      return NextResponse.json(
        { error: `留言不能超过 ${MAX_AUTHED_LENGTH} 字` },
        { status: 400 }
      )
    }

    const rateLimitKey = isAnonymous
      ? getKey(`anon:${getTrustedProxyIp(req) ?? 'unknown'}`)
      : getKey(user.id)

    const { success } = await ratelimit.limit(rateLimitKey)
    if (!success) {
      return NextResponse.json(
        { error: '发送太频繁，请稍后再试' },
        { status: 429 }
      )
    }

    const guestbookData = isAnonymous
      ? {
          userId: ANONYMOUS_USER_ID,
          message,
          userInfo: {
            firstName: '访客',
            lastName: null,
            imageUrl: null,
          },
        }
      : {
          userId: user.id,
          message,
          userInfo: {
            firstName: user.firstName,
            lastName: user.lastName,
            imageUrl: user.imageUrl,
          },
        }

    if (env.NODE_ENV === 'production' && env.SITE_NOTIFICATION_EMAIL_TO) {
      await resend.emails.send({
        from: emailConfig.from,
        to: env.SITE_NOTIFICATION_EMAIL_TO,
        subject: isAnonymous
          ? '👋 有人匿名在留言墙留言了'
          : '👋 有人刚刚在留言墙留言了',
        react: NewGuestbookEmail({
          link: url(`/guestbook`).href,
          userFirstName: guestbookData.userInfo.firstName,
          userLastName: guestbookData.userInfo.lastName,
          userImageUrl: guestbookData.userInfo.imageUrl,
          commentContent: message,
        }),
      })
    }

    const [newGuestbook] = await db
      .insert(guestbook)
      .values(guestbookData)
      .returning({
        newId: guestbook.id,
      })

    return NextResponse.json(
      {
        ...guestbookData,
        id: GuestbookHashids.encode(newGuestbook.newId),
        createdAt: new Date(),
        reply: null,
        repliedAt: null,
      } satisfies GuestbookDto,
      {
        status: 201,
      }
    )
  } catch (error) {
    console.error('[Guestbook POST]', error)
    if (error instanceof z.ZodError || error instanceof SyntaxError) {
      return NextResponse.json(
        { error: '留言内容格式不正确' },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: '留言发送失败，请稍后再试' },
      { status: 500 }
    )
  }
}
