import { url } from '~/lib'
import { getPublicSitePosts, publicSitePages } from '~/lib/public-site-pages'

function markdownLink(title: string, path: string) {
  const label = title.replace(/\s+/g, ' ').trim().replace(/[\\\[\]]/g, '\\$&')
  return `- [${label}](<${url(path).href}>)`
}

export async function GET() {
  const posts = await getPublicSitePosts()
  const text = [
    '# 青柠夜栈',
    '',
    '> Tech · Life · Share。reidliao.dev 是 0xDarkLime 维护的个人技术博客，记录全栈建站、云端架构、系统运维与 Docker 自建实践。',
    '',
    '## 主要页面',
    '',
    ...publicSitePages.map(({ title, path }) => markdownLink(title, path)),
    '',
    '## 文章',
    '',
    ...posts.map(({ title, slug }) => markdownLink(title, `/blog/${encodeURIComponent(slug)}`)),
    '',
  ].join('\n')

  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
