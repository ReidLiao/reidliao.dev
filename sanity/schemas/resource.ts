import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'resource',
  title: '资源',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: '名称',
      type: 'string',
      validation: (Rule) => Rule.required().max(120),
    }),
    defineField({
      name: 'titleColor',
      title: '标题颜色',
      type: 'string',
      initialValue: 'default',
      options: {
        list: [
          { title: '默认（浅色主题为黑色）', value: 'default' },
          { title: '红色', value: 'red' },
        ],
      },
    }),
    defineField({
      name: 'titleBadge',
      title: '标题小标',
      type: 'string',
      description: '例如「推荐」，留空则不显示。',
      validation: (Rule) => Rule.max(12),
    }),
    defineField({
      name: 'url',
      title: '夸克链接',
      type: 'url',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'publishedAt',
      title: '发布时间',
      type: 'date',
      options: { dateFormat: 'YYYY-MM-DD' },
    }),
    defineField({
      name: 'size',
      title: '大小',
      type: 'string',
      description: '例如：1.2 GB',
      validation: (Rule) => Rule.max(80),
    }),
  ],
  preview: { select: { title: 'name' } },
})
