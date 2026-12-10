import { defineField, defineType } from 'sanity'

import { resourceCategories } from '~/config/resources'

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
      name: 'coverImage',
      title: '封面图',
      type: 'image',
      description: '建议使用 16:9 横图。留空时，资源卡片只显示文字和下载入口。',
      options: { hotspot: true },
      fields: [
        defineField({
          name: 'alt',
          title: '图片说明',
          type: 'string',
          description: '图片传达额外信息时填写，便于屏幕阅读器读出。',
        }),
      ],
    }),
    defineField({
      name: 'resourceCategory',
      title: '资源分类',
      type: 'string',
      description: '请选择资源显示的分类。留空时，资源不会在资源页显示。',
      options: { list: [...resourceCategories], layout: 'dropdown' },
      validation: (Rule) => Rule.custom((value) =>
        value == null || resourceCategories.some((category) => category.value === value)
          ? true
          : '请选择列表中的资源分类。'
      ),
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
      name: 'pinned',
      title: '置顶',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'titleBadge',
      title: '标题小标',
      type: 'string',
      hidden: true,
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
      hidden: true,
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
