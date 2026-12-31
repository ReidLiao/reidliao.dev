import { createPrivateKey } from 'node:crypto'

import { AlipaySdk } from 'alipay-sdk'

import { cents, chinaTime, yuan } from './price'

const gateway = 'https://openapi.alipay.com/gateway.do'
const base = 'https://reidliao.dev'

function sdk() {
  const appId = process.env.ALIPAY_APP_ID
  const privateKey = process.env.ALIPAY_PRIVATE_KEY?.replace(
    /\\n/g,
    '\n'
  ).trim()
  const alipayPublicKey = process.env.ALIPAY_PUBLIC_KEY?.replace(
    /\\n/g,
    '\n'
  ).trim()
  if (
    !appId ||
    !privateKey ||
    !alipayPublicKey ||
    !process.env.ALIPAY_SELLER_ID
  ) {
    throw new Error('Missing payment configuration')
  }
  const pkcs8 =
    privateKey.includes('BEGIN PRIVATE KEY') ||
    (!privateKey.includes('BEGIN') && isPkcs8(privateKey))
  return new AlipaySdk({
    appId,
    privateKey,
    alipayPublicKey,
    gateway,
    keyType: pkcs8 ? 'PKCS8' : 'PKCS1',
    signType: 'RSA2',
    camelcase: false,
    timeout: 5000,
  })
}

function isPkcs8(value: string) {
  try {
    createPrivateKey({
      key: Buffer.from(value, 'base64'),
      format: 'der',
      type: 'pkcs8',
    })
    return true
  } catch {
    return false
  }
}

export function checkoutUrl(
  id: string,
  name: string,
  amount: number,
  expires: Date,
  path: string
) {
  return sdk().pageExecute('alipay.trade.page.pay', 'GET', {
    timestamp: chinaTime(new Date()),
    returnUrl: base + path.split('#')[0],
    notifyUrl: base + '/api/alipay/notify',
    bizContent: {
      out_trade_no: id,
      product_code: 'FAST_INSTANT_TRADE_PAY',
      subject: name,
      total_amount: yuan(amount),
      time_expire: chinaTime(expires),
    },
  })
}

export function verifyPayment(data: Record<string, string>) {
  if (
    data.sign_type !== 'RSA2' ||
    !data.sign ||
    !data.app_id ||
    data.app_id !== process.env.ALIPAY_APP_ID ||
    !data.seller_id ||
    data.seller_id !== process.env.ALIPAY_SELLER_ID ||
    !data.trade_no ||
    !data.out_trade_no ||
    !sdk().checkNotifySignV2({ ...data })
  )
    return null
  const paidAt = new Date(data.gmt_payment?.replace(' ', 'T') + '+08:00')
  const amount = cents(data.total_amount)
  if (
    !amount ||
    !Number.isFinite(paidAt.getTime()) ||
    !['TRADE_SUCCESS', 'TRADE_FINISHED'].includes(data.trade_status ?? '')
  )
    return null
  return { id: data.out_trade_no, tradeNo: data.trade_no, amount, paidAt }
}

// 交易已过本地有效期时仍需查账，避免通知迟到造成重复付款。
export async function unpaidAndClosed(id: string) {
  const result = await sdk().exec(
    'alipay.trade.query',
    { timestamp: chinaTime(new Date()), bizContent: { out_trade_no: id } },
    { validateSign: true }
  )
  return (
    result.sub_code === 'ACQ.TRADE_NOT_EXIST' ||
    (result.code === '10000' &&
      result.out_trade_no === id &&
      result.trade_status === 'TRADE_CLOSED')
  )
}

export async function refundFirst(id: string, tradeNo: string, amount: number) {
  const response = await sdk().exec(
    'alipay.trade.refund',
    {
      timestamp: chinaTime(new Date()),
      bizContent: {
        out_trade_no: id,
        trade_no: tradeNo,
        refund_amount: yuan(amount),
        out_request_no: 'R' + id,
        refund_reason: '分笔付款未完成，退还首笔',
      },
    },
    { validateSign: true }
  )
  if (
    response.code !== '10000' ||
    response.trade_no !== tradeNo ||
    response.out_trade_no !== id ||
    cents(response.refund_fee) !== amount
  ) {
    throw new Error('Refund not confirmed')
  }
}
