import { getBlogPostsForSitemap } from '~/sanity/queries'

export const publicSitePages = [
  { path: '/', title: '青柠夜栈' },
  { path: '/blog', title: '近期写作' },
  { path: '/vps', title: '机房' },
  { path: '/donate', title: '捐赠' },
  { path: '/guestbook', title: '留言墙' },
  { path: '/about', title: '关于青柠夜栈' },
  { path: '/links', title: '友情链接' },
  { path: '/resources', title: '资源' },
  { path: '/submit', title: '投稿推荐' },
] as const

export async function getPublicSitePosts() {
  const posts = await getBlogPostsForSitemap()
  return (posts ?? []).filter((post) => post.slug !== 'test')
}
