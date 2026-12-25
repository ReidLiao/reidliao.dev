const MAX_REPORT_BYTES = 16 * 1024
const MAX_LOGS_PER_MINUTE = 60
let logMinute = 0
let logCount = 0

export async function POST(request: Request) {
  const contentType = request.headers.get('content-type')?.split(';')[0]
  if (contentType !== 'application/csp-report') {
    return new Response(null, { status: 415 })
  }

  const reader = request.body?.getReader()
  if (!reader) return new Response(null, { status: 400 })

  try {
    const decoder = new TextDecoder()
    let bytes = 0
    let body = ''
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      bytes += value.byteLength
      if (bytes > MAX_REPORT_BYTES) {
        await reader.cancel()
        return new Response(null, { status: 413 })
      }
      body += decoder.decode(value, { stream: true })
    }

    const report = JSON.parse(body + decoder.decode())?.['csp-report']
    const directive: unknown = report?.['effective-directive']
    const blocked: unknown = report?.['blocked-uri']
    if (typeof directive !== 'string' || !/^[a-z-]{1,64}$/.test(directive)) {
      return new Response(null, { status: 400 })
    }

    // 限制每个进程的日志量，不记录完整 URL、登录参数或订阅令牌。
    const minute = Math.floor(Date.now() / 60000)
    if (minute !== logMinute) {
      logMinute = minute
      logCount = 0
    }
    if (logCount < MAX_LOGS_PER_MINUTE) {
      const origin =
        typeof blocked === 'string' && /^https?:\/\//.test(blocked)
          ? new URL(blocked).origin.slice(0, 270)
          : 'inline-or-local'
      console.warn('[CSP Report-Only]', directive, origin)
      logCount++
    }
  } catch {
    return new Response(null, { status: 400 })
  }
  return new Response(null, { status: 204 })
}
