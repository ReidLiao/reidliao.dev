import { groq } from 'next-sanity'
import { cache } from 'react'
import type { Image } from 'sanity'

import { type DownloadLink, getDownloadLinks, getFormats } from '~/config/resources'
import { cdnImageSrc } from '~/lib/cdn-image'
import { client } from '~/sanity/lib/client'
import { urlForImage } from '~/sanity/lib/image'

export type Resource = {
  _id: string
  name: string
  paid?: boolean
  productId?: string
  summary?: string | null
  titleColor?: string | null
  downloadLinks: DownloadLink[]
  publishedAt?: string | null
  formats: string[]
  size?: string | null
  avatarSrc?: string
}

type ResourceDocument = Omit<Resource, 'avatarSrc' | 'formats' | 'downloadLinks'> & {
  avatar?: Image | null
  formats?: string[] | null
  format?: string | null
  url?: string | null
  downloadLinks?: DownloadLink[] | null
}

export type ResourcesPageSettings = {
  description?: string | null
  badges?: string[] | null
  downloadTips?: string[] | null
  order?: string[] | null
}

export const getResourcesPageSettings = cache(async (): Promise<ResourcesPageSettings> => {
  const settings = await client.fetch<ResourcesPageSettings | null>(groq`
    *[_type == "settings" && _id == "settings"][0] {
      "description": resourcesPage.description,
      "badges": resourcesPage.badges,
      "downloadTips": resourcesPage.downloadTips,
      "order": resourcesPage.order[]._ref
    }
  `, {}, { next: { tags: ['settings'], revalidate: 60 } })

  return settings ?? {}
})

export const getResources = async (): Promise<Resource[]> => {
  const resources = await client.withConfig({ useCdn: false }).fetch<ResourceDocument[]>(groq`
    *[_type == "resource" && !(_id in path("drafts.**")) && defined(name) && (paid == true || defined(url) || count(downloadLinks[defined(url)]) > 0)]
      | order(publishedAt desc, _createdAt desc) {
        _id,
        name,
        summary,
        titleColor,
        paid,
        "productId": product._ref,
        paid != true => {downloadLinks[]{name, url}, url},
        publishedAt,
        format,
        size,
        formats,
        "avatar": select(defined(uploaderAvatar.asset._ref) => uploaderAvatar)
      }
  `, {}, { next: { tags: ['resources'], revalidate: 30 } })

  return (resources ?? []).map(({ avatar, formats, format, downloadLinks, url, ...resource }) => ({
    ...resource,
    formats: getFormats(formats, format),
    downloadLinks: getDownloadLinks(downloadLinks, url),
    avatarSrc: avatar ? cdnImageSrc(urlForImage(avatar).width(64).height(64).fit('crop').url()) : undefined,
  }))
}
