import { groq } from 'next-sanity'
import type { Image } from 'sanity'

import { cdnImageSrc } from '~/lib/cdn-image'
import { client } from '~/sanity/lib/client'
import { urlForImage } from '~/sanity/lib/image'

export type Resource = {
  _id: string
  name: string
  summary?: string | null
  titleColor?: string | null
  resourceCategory?: string | null
  url: string
  publishedAt?: string | null
  updatedAt?: string | null
  format?: string | null
  size?: string | null
  storage?: string | null
  avatarSrc?: string
}

type ResourceDocument = Omit<Resource, 'avatarSrc'> & { avatar?: Image | null }

export type ResourcesPageSettings = {
  description?: string | null
  badges?: string[] | null
  downloadTips?: string[] | null
  order?: string[] | null
}

export const getResourcesPageSettings = async (): Promise<ResourcesPageSettings> => {
  const settings = await client.fetch<ResourcesPageSettings | null>(groq`
    *[_type == "settings" && _id == "settings"][0] {
      "description": resourcesPage.description,
      "badges": resourcesPage.badges,
      "downloadTips": resourcesPage.downloadTips,
      "order": resourcesPage.order[]._ref
    }
  `, {}, { next: { tags: ['settings'], revalidate: 60 } })

  return settings ?? {}
}

export const getResources = async (): Promise<Resource[]> => {
  const resources = await client.withConfig({ useCdn: false }).fetch<ResourceDocument[]>(groq`
    *[_type == "resource" && !(_id in path("drafts.**")) && defined(name) && defined(url)]
      | order(publishedAt desc, _createdAt desc) {
        _id,
        name,
        summary,
        titleColor,
        resourceCategory,
        url,
        publishedAt,
        updatedAt,
        format,
        size,
        storage,
        "avatar": select(defined(uploaderAvatar.asset._ref) => uploaderAvatar)
      }
  `, {}, { next: { tags: ['resources'], revalidate: 30 } })

  return (resources ?? []).map(({ avatar, ...resource }) => ({
    ...resource,
    avatarSrc: avatar ? cdnImageSrc(urlForImage(avatar).width(64).height(64).fit('crop').url()) : undefined,
  }))
}
