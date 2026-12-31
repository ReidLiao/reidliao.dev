export const singleLimit = 5000
export const dailyLimit = 100000

export function cents(price: unknown) {
  if (typeof price !== 'number' && typeof price !== 'string') return 0
  const match = /^(\d{1,8})(?:\.(\d{1,2}))?$/.exec(String(price))
  if (!match) return 0
  return Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'))
}

export function yuan(amount: number) {
  return (amount / 100).toFixed(2)
}

export function installments(amount: number) {
  if (!Number.isSafeInteger(amount) || amount <= 0) return []
  if (amount <= singleLimit) return [amount]
  if (process.env.ALIPAY_SPLIT_ENABLED !== 'true' || amount > singleLimit * 2)
    return []
  const first =
    amount % 100 === 0 ? Math.floor(amount / 200) * 100 : Math.floor(amount / 2)
  return [first, amount - first]
}

export function chinaTime(date: Date) {
  return new Date(date.getTime() + 8 * 3600000)
    .toISOString()
    .slice(0, 19)
    .replace('T', ' ')
}
