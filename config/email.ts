import { env } from '~/env.mjs'

const configuredFrom = env.NEXT_PUBLIC_SITE_EMAIL_FROM
const fromAddress = configuredFrom.match(/<([^>]+)>/)?.[1] ?? configuredFrom

export const emailConfig = {
  from: `青柠夜栈 <${fromAddress}>`,
  baseUrl:
    env.NODE_ENV === 'production'
      ? env.NEXT_PUBLIC_SITE_URL
      : 'http://localhost:3000',
}
