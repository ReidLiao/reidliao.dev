import { verifyPayment } from '~/lib/purchases/alipay'
import { settle } from '~/lib/purchases/orders'
import { sendReceipt } from '~/lib/purchases/receipt'

export const runtime = 'nodejs'

export async function POST(req: Request) {
  try {
    if (
      !req.headers
        .get('content-type')
        ?.toLowerCase()
        .startsWith('application/x-www-form-urlencoded')
    )
      return new Response('failure', { status: 400 })
    const fields = new URLSearchParams(await req.text())
    if (new Set(fields.keys()).size !== fields.size)
      return new Response('failure', { status: 400 })
    const payment = verifyPayment(Object.fromEntries(fields))
    if (!payment) return new Response('failure', { status: 400 })
    const order = await settle(payment)
    if (order?.paidAt && !order.emailedAt) await sendReceipt(order)
    return new Response('success')
  } catch {
    // 不记录带密钥、签名或买家信息的 SDK 请求。邮件失败可通过通知重试。
    console.error('[Alipay] 通知处理未完成')
    return new Response('failure', { status: 500 })
  }
}
