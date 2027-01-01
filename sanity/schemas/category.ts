import { defineField, defineType } from 'sanity'

import { ScriptIcon } from '~/assets'

export default defineType({
  name: 'category',
  title: '分类',
  type: 'document',
  icon: ScriptIcon,
  fields: [
    defineField({
      name: 'title',
      title: '名称',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: '链接标识符',
      type: 'slug',
      options: {
        source: 'title',
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'order',
      title: '排序权重',
      type: 'number',
      description: '数值越小越靠前，留空则按名称排序。',
    }),
    defineField({
      name: 'description',
      title: '简单介绍',
      type: 'text',
    }),
  ],
})
