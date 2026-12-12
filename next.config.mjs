/**
 * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation.
 * This is especially useful for Docker builds.
 */
!process.env.SKIP_ENV_VALIDATION && (await import('./env.mjs'))

/** @type {import('next').NextConfig} */
const nextConfig = {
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
