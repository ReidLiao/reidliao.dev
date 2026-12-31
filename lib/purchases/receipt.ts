import { randomUUID } from 'node:crypto'

import { eq } from 'drizzle-orm'

import { emailConfig } from '~/config/email'
import { db } from '~/db'
import { orderEvents, orders } from '~/db/schema'
import { resend } from '~/lib/mail'

import { delivery } from './catalog'
import { type Order, PurchaseError } from './orders'
import { chinaTime, yuan } from './price'

export async function sendReceipt(
  order: Order,
  actor?: string,
  direct = false
) {
  if (!order.unlockedAt || order.refundRequestedAt)
    throw new PurchaseError('请先确认订单已解锁。')
  if (!actor && (!order.paidAt || order.emailedAt)) return
  if (direct && (!actor || order.kind !== 'download'))
    throw new PurchaseError('该订单不能发送下载链接。')
  const link = direct
    ? (await delivery(order.productId, order.kind)).link
    : 'https://reidliao.dev' + order.path
  if (!link) throw new Error('No download link')
  const result = await resend.emails.send(
    {
      from: emailConfig.from,
      to: order.email,
      replyTo: 'hi@reidliao.dev',
      subject:
        '青柠夜栈｜' +
        (direct
          ? '下载链接'
          : order.paidAt
            ? '订单支付成功'
            : '订单已人工解锁'),
      text: [
        '订单号：' + order.id,
        '产品：' + order.name,
        '订单价格：¥' + yuan(order.amount),
        order.paidAt
          ? '支付时间：' + chinaTime(order.paidAt) + '（北京时间）'
          : '站长已人工解锁，订单未付清。',
        '',
        direct
          ? '夸克下载链接：'
          : '用购买时的账号登录，打开下方链接即可' +
            (order.kind === 'article' ? '阅读文章' : '下载产品') +
            '。',
        link,
        '',
        '如有问题，请凭订单号联系站长 hi@reidliao.dev。',
      ].join('\n'),
    },
    { idempotencyKey: actor ? randomUUID() : 'receipt-' + order.id }
  )
  if (result.error) throw new Error('Receipt delivery failed')
  await db.transaction(async (tx) => {
    if (!direct)
      await tx
        .update(orders)
        .set({ emailedAt: new Date() })
        .where(eq(orders.id, order.id))
    await tx.insert(orderEvents).values({
      orderId: order.id,
      actor: actor ?? 'system',
      action: direct ? '发送下载链接' : actor ? '补发订单邮件' : '发送订单邮件',
    })
  })
}
