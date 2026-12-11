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
      name: 'summary',
      title: '一句话介绍',
      type: 'string',
      description: '选填，显示在资源名称下方。',
      validation: (Rule) => Rule.max(160),
    }),
    defineField({
      name: 'resourceCategory',
      title: '资源类目',
      type: 'string',
      options: { list: [...resourceCategories], layout: 'dropdown' },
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
      name: 'updatedAt',
      title: '更新时间',
      type: 'date',
      options: { dateFormat: 'YYYY-MM-DD' },
    }),
    defineField({
      name: 'uploaderAvatar',
      title: '上传者头像',
      type: 'image',
      description: '选填，留空时使用网站头像。',
      options: { hotspot: true },
    }),
    defineField({
      name: 'format',
      title: '格式',
      type: 'string',
      description: '选填，例如 PDF 或 ZIP。',
      validation: (Rule) => Rule.max(40),
    }),
    defineField({
      name: 'size',
      title: '大小',
      type: 'string',
      description: '例如：1.2 GB',
      validation: (Rule) => Rule.max(80),
    }),
    defineField({
      name: 'storage',
      title: '网盘标签',
      type: 'string',
      description: '选填，选中后在卡片显示。',
      options: { list: ['夸克网盘'], layout: 'dropdown' },
    }),
  ],
  preview: { select: { title: 'name' } },
})
