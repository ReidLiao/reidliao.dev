/**
 * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation.
 * This is especially useful for Docker builds.
 */
!process.env.SKIP_ENV_VALIDATION && (await import('./env.mjs'))

const reportOnlyCsp = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self' https://clerk.reidliao.dev",
  "script-src 'self' 'unsafe-inline' https://clerk.reidliao.dev https://challenges.cloudflare.com https://*.protect.clerk.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://cdn.sanity.io https://img.clerk.com https://clerk.reidliao.dev https://pbs.twimg.com https://abs.twimg.com",
  "font-src 'self' data:",
  "connect-src 'self' https://clerk.reidliao.dev https://*.protect.clerk.com:* https://cdn.sanity.io https://*.sanity.io wss://*.sanity.io",
  "frame-src 'self' https://clerk.reidliao.dev https://challenges.cloudflare.com https://*.protect.clerk.com https://www.youtube-nocookie.com https://player.bilibili.com",
  "media-src 'self' blob: https://cdn.sanity.io https://video.twimg.com",
  "worker-src 'self' blob:",
  'report-uri /api/csp-report',
].join('; ')

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          // 验证本站及所有子域均支持 HTTPS 后，再升至 max-age=31536000; includeSubDomains。
          { key: 'Strict-Transport-Security', value: 'max-age=86400' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
          },
          { key: 'Content-Security-Policy-Report-Only', value: reportOnlyCsp },
        ],
      },
      // 开发资源会就地更新，保留 Next.js 的重新验证行为。
      ...(process.env.NODE_ENV === 'production'
        ? [
            {
              source: '/_next/static/:path((?!service-worker(?:/|$)).*)',
              headers: [
                {
                  key: 'Cache-Control',
                  value: 'public, max-age=31536000, immutable',
                },
              ],
            },
          ]
        : []),
    ]
  },
  allowedDevOrigins: ['192.168.5.14'],
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    // Docker 自建：走自定义 loader，把请求转到同源 /api/img 磁盘缓存，
    // 让 Sanity 图片按 srcSet 尺寸取，移动端不再拉桌面尺寸。
    loader: 'custom',
    loaderFile: './lib/image-loader.ts',
  },

  experimental: {
    taint: true,
  },

  redirects() {
    return [
      {
        source: '/projects',
        destination: '/vps',
        permanent: true,
      },
      {
        source: '/twitter',
        destination: 'https://x.com/reidliao',
        permanent: true,
      },
      {
        source: '/x',
        destination: 'https://x.com/reidliao',
        permanent: true,
      },
      {
        source: '/youtube',
        destination: 'https://www.youtube.com/@LiaoReid',
        permanent: true,
      },
      {
        source: '/bilibili',
        destination: 'https://space.bilibili.com/692964587',
        permanent: true,
      },
      {
        source: '/tg',
        destination: 'https://t.me/ReidLiao',
        permanent: true,
      },
      {
        source: '/github',
        destination: 'https://github.com/ReidLiao/reidliao.dev',
        permanent: true,
      },
    ]
  },

  rewrites() {
    return [
      ...Object.entries({
        '': '',
        '/about': '-2sch2s',
        '/blog': '-s2ez8d',
        '/donate': '-n5d844',
        '/guestbook': '-kky8vg',
        '/links': '-309fru',
        '/resources': '-1dwo3p',
        '/submit': '-wyuvhp',
        '/vps': '-1gicll',
      }).flatMap(([route, suffix]) =>
        ['opengraph-image', 'twitter-image'].flatMap((name) => {
          const destination = `${route}/${name}${suffix}.jpg`
          // Previously shared PNG URLs and explicit metadata URLs resolve to the JPEG.
          const sources = [`${route}/${name}.png`]
          if (suffix) {
            sources.push(`${route}/${name}${suffix}.png`, `${route}/${name}.jpg`)
          }
          return sources.map((source) => ({ source, destination }))
        }),
      ),
      {
        source: '/feed',
        destination: '/feed.xml',
      },
      {
        source: '/rss',
        destination: '/feed.xml',
      },
      {
        source: '/rss.xml',
        destination: '/feed.xml',
      },
    ]
  },
}

export default nextConfig
