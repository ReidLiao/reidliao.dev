import { defineField, defineType } from 'sanity'

import { resourceTitleColors } from '~/config/resources'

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
      name: 'titleColor',
      title: '标题颜色',
      type: 'string',
      initialValue: 'default',
      options: {
        list: Object.entries(resourceTitleColors).map(([value, { title }]) => ({ title, value })),
      },
    }),
    defineField({
      name: 'downloadLinks',
      title: '下载链接',
      type: 'array',
      of: [{
        type: 'object',
        name: 'downloadLink',
        fields: [
          defineField({
            name: 'name', title: '网盘名称', type: 'string', initialValue: '夸克网盘',
            validation: (rule) => rule.required().regex(/\S/, { name: '非空名称' }),
          }),
          defineField({
            name: 'url', title: '链接', type: 'url',
            validation: (rule) => rule.required().uri({ scheme: ['http', 'https'] }),
          }),
        ],
        preview: { select: { title: 'name', subtitle: 'url' } },
      }],
      validation: (rule) => rule.custom((links, { document }) =>
        links?.length || document?.url ? true : '请至少添加一个下载链接。'
      ),
    }),
    defineField({ name: 'url', title: '旧夸克链接', type: 'url', hidden: true }),
    defineField({
      name: 'publishedAt',
      title: '发布时间',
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
      name: 'formats',
      title: '格式',
      type: 'array',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
      description: '可添加多个，按此处顺序显示；每项填写一个 Badge 文案。',
    }),
    defineField({ name: 'format', title: '旧格式', type: 'string', hidden: true }),
    defineField({
      name: 'size',
      title: '大小',
      type: 'string',
      description: '例如：1.2 GB',
      validation: (Rule) => Rule.max(80),
    }),
    defineField({ name: 'storage', title: '旧网盘标签', type: 'string', hidden: true }),
  ],
  preview: { select: { title: 'name' } },
})
