import { type SchemaTypeDefinition } from 'sanity'

import { readingTimeType } from '~/sanity/schemas/types/readingTime'

import blockContent, { downloadItem } from './schemas/blockContent'
import category from './schemas/category'
import changelog from './schemas/changelog'
import donor from './schemas/donor'
import friendLink from './schemas/friendLink'
import offerSupplier from './schemas/offerSupplier'
import post from './schemas/post'
import product from './schemas/product'
import project from './schemas/project'
import resource from './schemas/resource'
import settings from './schemas/settings'

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [
    readingTimeType,
    downloadItem,
    post,
    category,
    changelog,
    donor,
    friendLink,
    blockContent,
    product,
    project,
    resource,
    offerSupplier,
    settings,
  ],
}
