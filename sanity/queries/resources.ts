import { groq } from 'next-sanity'
import type { Image } from 'sanity'

import type { ResourceCategory } from '~/config/resources'
import { cdnImageSrc } from '~/lib/cdn-image'
import { client } from '~/sanity/lib/client'
import { urlForImage } from '~/sanity/lib/image'

export type Resource = {
  _id: string
  name: string
  titleColor?: string | null
  pinned?: boolean | null
  resourceCategory?: ResourceCategory | null
  category?: string | null
  url: string
  size?: string | null
  cover?: { src: string; alt: string }
}

type ResourceDocument = Omit<Resource, 'cover'> & {
  coverImage?: (Image & { alt?: string }) | null
}

export type ResourcesPageSettings = {
  description?: string | null
  downloadTips?: string[] | null
}

export const getResourcesPageSettings = async (): Promise<ResourcesPageSettings> => {
  const settings = await client.fetch<ResourcesPageSettings | null>(groq`
    *[_type == "settings" && _id == "settings"][0] {
      "description": resourcesPage.description,
      "downloadTips": resourcesPage.downloadTips
    }
  `, {}, { next: { tags: ['settings'], revalidate: 60 } })

  return settings ?? {}
}

export const getResources = async (): Promise<Resource[]> => {
  const resources = await client.withConfig({ useCdn: false }).fetch<ResourceDocument[]>(groq`
    *[_type == "resource" && !(_id in path("drafts.**")) && defined(name) && defined(url)]
      | order(select(pinned == true => 1, 0) desc, publishedAt desc, _createdAt desc) {
        _id,
        name,
        titleColor,
        pinned,
        resourceCategory,
        "category": select(string(category) == category => category, null),
        url,
        size,
        "coverImage": select(defined(coverImage.asset._ref) => coverImage)
      }
  `, {}, { next: { tags: ['resources'], revalidate: 30 } })

  return (resources ?? []).map(({ coverImage, ...resource }) => {
    if (!coverImage) return resource

    const src = cdnImageSrc(urlForImage(coverImage).size(800, 450).fit('crop').url())
    return { ...resource, cover: { src, alt: coverImage.alt?.trim() ?? '' } }
  })
}
