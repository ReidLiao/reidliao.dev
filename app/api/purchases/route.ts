import { auth, currentUser } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { z } from 'zod'

import { delivery, getOffer, sourceSchema } from '~/lib/purchases/catalog'
import { buyerOrder, checkout, PurchaseError } from '~/lib/purchases/orders'
import { installments } from '~/lib/purchases/price'

function reply(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { 'Cache-Control': 'private, no-store' },
  })
}

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams
  const source = sourceSchema.safeParse(Object.fromEntries(params))
  if (!source.success) return reply({ error: '购买信息无效。' }, 400)
  try {
    const offer = await getOffer(source.data)
    if (!offer) return reply({ error: '产品暂不可用。' }, 404)
    const { userId } = await auth()
    const record = userId ? await buyerOrder(userId, offer) : null
    const order = record?.order
    const amount = order?.amount ?? offer.amount
    const parts = record?.parts ?? []
    const paid = parts.filter((p) => p.paidAt).reduce((s, p) => s + p.amount, 0)
    const unlocked = Boolean(order?.unlockedAt && !order.refundRequestedAt)
    const open = parts.find((p) => !p.paidAt && !p.closedAt)
    return reply({
      userId,
      name: offer.name,
      amount,
      steps: installments(amount),
      paid,
      orderId: order?.id,
      unlocked,
      refunding: Boolean(order?.refundRequestedAt),
      pending: Boolean(open && open.expiresAt.getTime() > Date.now()),
      ...(unlocked ? await delivery(offer.productId, offer.kind) : {}),
    })
  } catch {
    console.error('[Purchases] 加载失败')
    return reply({ error: '暂时无法读取购买信息，请稍后重试。' }, 503)
  }
}

const checkoutSchema = sourceSchema.extend({
  amount: z.int().positive(),
  paid: z.int().nonnegative(),
})

export async function POST(req: Request) {
  if (
    !req.headers.get('content-type')?.startsWith('application/json') ||
    req.headers.get('sec-fetch-site') === 'cross-site'
  )
    return reply({ error: '请求无效。' }, 403)
  try {
    const user = await currentUser()
    if (!user) return reply({ error: '请先登录。' }, 401)
    const email = user.primaryEmailAddress
    if (email?.verification?.status !== 'verified')
      return reply({ error: '请先在账号中验证邮箱。' }, 400)
    const source = checkoutSchema.safeParse(await req.json())
    if (!source.success) return reply({ error: '购买信息无效。' }, 400)
    const offer = await getOffer(source.data)
    if (!offer) return reply({ error: '产品已下架。' }, 404)
    const url = await checkout(
      user.id,
      email.emailAddress,
      offer,
      source.data.amount,
      source.data.paid
    )
    return reply({ url })
  } catch (error) {
    if (error instanceof SyntaxError)
      return reply({ error: '购买信息无效。' }, 400)
    if (error instanceof PurchaseError)
      return reply({ error: error.message }, 409)
    console.error('[Purchases] 创建支付请求失败')
    return reply({ error: '暂时无法发起支付，请稍后重试或联系站长。' }, 503)
  }
}
