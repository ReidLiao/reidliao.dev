import { groq } from 'next-sanity'

import { client } from '~/sanity/lib/client'

export type Resource = {
  _id: string
  name: string
  titleColor?: string | null
  titleBadge?: string | null
  category?: string | null
  url: string
  publishedAt?: string | null
  size?: string | null
}

export type ResourcesPageSettings = {
  description?: string | null
  badges?: string[] | null
  downloadTips?: string[] | null
}

export const getResourcesPageSettings = async (): Promise<ResourcesPageSettings> => {
  const settings = await client.fetch<ResourcesPageSettings | null>(groq`
    *[_type == "settings" && _id == "settings"][0] {
      "description": resourcesPage.description,
      "badges": resourcesPage.badges,
      "downloadTips": resourcesPage.downloadTips
    }
  `, {}, { next: { tags: ['settings'], revalidate: 60 } })

  return settings ?? {}
}

export const getResources = async (): Promise<Resource[]> => {
  const resources = await client.withConfig({ useCdn: false }).fetch<Resource[]>(groq`
    *[_type == "resource" && !(_id in path("drafts.**")) && defined(name) && defined(url)]
      | order(publishedAt desc, _createdAt desc) {
        _id,
        name,
        titleColor,
        titleBadge,
        "category": select(string(category) == category => category, null),
        url,
        publishedAt,
        size
      }
  `, {}, { next: { tags: ['resources'], revalidate: 30 } })

  return resources ?? []
}
